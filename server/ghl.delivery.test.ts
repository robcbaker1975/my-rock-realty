import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendToGHL } from "./_core/ghl";
import { FORM_VARIANTS } from "../client/src/lib/formVariants";

const data = { name: "Synthetic Tester", email: "qa@example.invalid", phone: "555-0100", interests: [], receiptDurability:"persistent" as const, receiptId:"00000000-0000-4000-8000-000000000001" };
const mockedFetch = vi.fn();
const ack = (json: unknown) => ({ ok: true, json: async () => json });
const contact = () => mockedFetch.mockResolvedValueOnce(ack({ contact: { id: "qa-contact" } }));
const note = () => mockedFetch.mockResolvedValueOnce(ack({ note: { id: "qa-note" } }));

describe("controlled CRM intake", () => {
  beforeEach(() => {
    mockedFetch.mockReset();
    vi.stubGlobal("fetch", mockedFetch);
    vi.stubEnv("WEBSITE_RECEIPT_MODE", "durable");
    vi.stubEnv("GHL_WEBSITE_CAPTURE_APPROVED", "true");
    vi.stubEnv("GHL_WEBSITE_AUTOMATION_ISOLATION_APPROVED", "true");
    vi.stubEnv("GHL_WEBSITE_APPROVED_LOCATION_ID", "qa-location");
    vi.stubEnv("GHL_API_BASE_URL", "https://services.leadconnectorhq.com");
    vi.stubEnv("GHL_API_KEY", "synthetic-only");
    vi.stubEnv("GHL_LOCATION_ID", "qa-location");
    vi.stubEnv("GHL_WEBSITE_NOTE_USER_ID", "qa-user");
    vi.stubEnv("GHL_PIPELINE_MAP", '{"General Inquiry":"qa-pipeline"}');
    vi.stubEnv("GHL_STAGE_MAP", '{"General Inquiry":"qa-stage"}');
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it.each([["GHL_WEBSITE_CAPTURE_APPROVED","false"],["GHL_WEBSITE_AUTOMATION_ISOLATION_APPROVED","false"],["GHL_WEBSITE_APPROVED_LOCATION_ID","wrong-location"],["GHL_WEBSITE_NOTE_USER_ID",""],["GHL_API_BASE_URL","https://qa.example.invalid"]])("holds invalid %s", async (key, value) => {
    vi.stubEnv(key, value);
    expect((await sendToGHL(data)).status).toBe("skipped");
    expect(mockedFetch).not.toHaveBeenCalled();
  });
  it.each(["process",undefined] as const)("holds non-durable receipt %s",async receiptDurability=>{
    expect((await sendToGHL({...data,receiptDurability})).status).toBe("skipped");
    expect(mockedFetch).not.toHaveBeenCalled();
  });
  it("holds unknown categories even with CRM credentials",async()=>{
    expect((await sendToGHL({...data,form_type:"unrecognized"})).status).toBe("skipped");
    expect(mockedFetch).not.toHaveBeenCalled();
  });
  it.each(Object.values(FORM_VARIANTS).map(v => v.form_type))("captures evidence for %s without routing", async form_type => {
    contact(); note();
    expect(await sendToGHL({...data, form_type, smsTransactionalConsent: true, smsMarketingConsent: false, message: "<img src=x>", page_url: "https://myrockhomes.com/test?secret=private#private"})).toEqual({ status: "success", contactId: "qa-contact" });
    expect(mockedFetch).toHaveBeenCalledTimes(2);
    const [[contactUrl, contactOptions],[noteUrl,noteOptions]] = mockedFetch.mock.calls;
    expect(contactUrl).toBe("https://services.leadconnectorhq.com/contacts/upsert");
    expect(JSON.parse(contactOptions.body)).toEqual({locationId:"qa-location",firstName:"Synthetic",lastName:"Tester",email:data.email,phone:data.phone});
    expect(noteUrl).toBe("https://services.leadconnectorhq.com/notes/?locationId=qa-location");
    const evidence = JSON.parse(noteOptions.body);
    expect(evidence.relations).toEqual([{objectKey:"contact",recordId:"qa-contact"}]);
    expect(evidence.userId).toBe("qa-user");
    expect(evidence.body).toContain("Form Type: "+form_type);
    expect(evidence.body).toContain("Transactional SMS: Checkbox selected");
    expect(evidence.body).toContain("Marketing SMS: Not granted");
    expect(evidence.body).toContain("&lt;img src=x&gt;");
    expect(evidence.body).not.toContain("secret=private");
    expect(evidence.body).not.toContain("<img");
  });
  it("records missing checkbox and missing-phone selection separately", async () => {
    contact(); note();
    await sendToGHL({...data, phone:undefined, smsMarketingConsent:true});
    const body=JSON.parse(mockedFetch.mock.calls[1][1].body).body;
    expect(body).toContain("Transactional SMS: Not collected");
    expect(body).toContain("Marketing SMS: Checkbox selected without a phone");
  });
  it.each(["timeout","502","missing ID"])("holds contact %s without retry", async issue => {
    if(issue==="timeout") mockedFetch.mockRejectedValueOnce(new Error("synthetic timeout"));
    else if(issue==="502") mockedFetch.mockResolvedValueOnce({ok:false,status:502});
    else mockedFetch.mockResolvedValueOnce(ack({contact:{}}));
    expect((await sendToGHL(data)).status).not.toBe("success");
    expect(mockedFetch).toHaveBeenCalledTimes(1);
  });
  it.each(["timeout","502","missing ID"])("holds partial note %s without retry", async issue => {
    contact();
    if(issue==="timeout") mockedFetch.mockRejectedValueOnce(new Error("synthetic timeout"));
    else if(issue==="502") mockedFetch.mockResolvedValueOnce({ok:false,status:502});
    else mockedFetch.mockResolvedValueOnce(ack({note:{}}));
    expect(await sendToGHL(data)).toMatchObject({status:"partial",contactId:"qa-contact"});
    expect(mockedFetch).toHaveBeenCalledTimes(2);
  });
});
