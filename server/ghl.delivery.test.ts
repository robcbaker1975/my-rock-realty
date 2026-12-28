import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {sendToGHL} from "./_core/ghl";
import {FORM_VARIANTS} from "../client/src/lib/formVariants";
const data={name:"Synthetic Tester",email:"qa@example.invalid",phone:"+13035550100",interests:[],receiptDurability:"persistent" as const,receiptId:"00000000-0000-4000-8000-000000000001"};
const mockedFetch=vi.fn();
const ack=(json:unknown)=>({ok:true,json:async()=>json});
const noMatch=()=>mockedFetch.mockResolvedValueOnce(ack({contacts:[]}));
const lookup=()=>{noMatch();noMatch();};
const contact=(overrides:Record<string,unknown>={})=>mockedFetch.mockResolvedValueOnce(ack({contact:{id:"qa-contact",locationId:"qa-location",email:data.email,phone:data.phone,dnd:true,...overrides}}));
const note=(overrides:Record<string,unknown>={})=>mockedFetch.mockResolvedValueOnce(ack({note:{id:"qa-note",userId:"qa-user",relations:[{objectKey:"contact",recordId:"qa-contact"}],...overrides}}));
const writes=()=>mockedFetch.mock.calls.filter(([,options])=>options.method==="POST");
describe("controlled create-only CRM intake",()=>{
  beforeEach(()=>{
    mockedFetch.mockReset();vi.stubGlobal("fetch",mockedFetch);
    vi.stubEnv("WEBSITE_RECEIPT_MODE","durable");vi.stubEnv("GHL_WEBSITE_CAPTURE_APPROVED","true");
    vi.stubEnv("GHL_WEBSITE_AUTOMATION_ISOLATION_APPROVED","true");vi.stubEnv("GHL_WEBSITE_CREATE_ONLY_VERIFIED","true");
    vi.stubEnv("GHL_WEBSITE_APPROVED_LOCATION_ID","qa-location");vi.stubEnv("GHL_API_BASE_URL","https://services.leadconnectorhq.com");
    vi.stubEnv("GHL_WEBSITE_SUBACCOUNT_TOKEN","synthetic-only");
    vi.stubEnv("GHL_API_KEY","legacy-should-not-be-used");
    vi.stubEnv("GHL_LOCATION_ID","qa-location");vi.stubEnv("GHL_WEBSITE_NOTE_USER_ID","qa-user");
  });
  afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});
  it.each([["GHL_WEBSITE_CAPTURE_APPROVED","false"],["GHL_WEBSITE_AUTOMATION_ISOLATION_APPROVED","false"],["GHL_WEBSITE_CREATE_ONLY_VERIFIED","false"],["GHL_WEBSITE_APPROVED_LOCATION_ID","wrong-location"],["GHL_WEBSITE_NOTE_USER_ID",""],["GHL_WEBSITE_SUBACCOUNT_TOKEN",""],["GHL_API_BASE_URL","https://qa.example.invalid"]])("holds invalid %s",async(key,value)=>{
    vi.stubEnv(key,value);expect((await sendToGHL(data)).status).toBe("skipped");expect(mockedFetch).not.toHaveBeenCalled();
  });
  it.each(["process",undefined] as const)("holds non-durable receipt %s",async receiptDurability=>{
    expect((await sendToGHL({...data,receiptDurability})).status).toBe("skipped");expect(mockedFetch).not.toHaveBeenCalled();
  });
  it("holds unknown categories and forged receipt IDs",async()=>{
    expect((await sendToGHL({...data,form_type:"unrecognized"})).status).toBe("skipped");
    expect((await sendToGHL({...data,receiptId:"------------------------------------"})).status).toBe("skipped");expect(mockedFetch).not.toHaveBeenCalled();
  });
  it.each(Object.values(FORM_VARIANTS).map(v=>v.form_type))("creates suppressed evidence for %s without routing",async form_type=>{
    lookup();contact();note();
    expect(await sendToGHL({...data,form_type,smsTransactionalConsent:true,smsMarketingConsent:false,message:"<img src=x>",page_url:"https://myrockhomes.com/test?secret=private#private"})).toEqual({status:"success",contactId:"qa-contact"});
    expect(mockedFetch).toHaveBeenCalledTimes(4);
    const [[emailUrl,emailOptions],[phoneUrl,phoneOptions],[contactUrl,contactOptions],[noteUrl,noteOptions]]=mockedFetch.mock.calls;
    expect(new URL(emailUrl).pathname).toBe("/contacts/lookup");expect(new URL(emailUrl).searchParams.get("email")).toBe(data.email);
    expect(new URL(emailUrl).searchParams.get("locationId")).toBe("qa-location");expect(new URL(emailUrl).searchParams.has("phone")).toBe(false);
    expect(new URL(phoneUrl).searchParams.get("phone")).toBe(data.phone);expect(new URL(phoneUrl).searchParams.has("email")).toBe(false);
    expect(emailOptions.method).toBe("GET");expect(phoneOptions.headers.Version).toBe("v4");
    expect(contactUrl).toBe("https://services.leadconnectorhq.com/contacts");expect(contactOptions.headers.Authorization).toBe("Bearer synthetic-only");
    expect(JSON.parse(contactOptions.body)).toEqual({firstName:"Synthetic",lastName:"Tester",email:data.email,phone:data.phone,dnd:true});
    expect(noteUrl).toBe("https://services.leadconnectorhq.com/notes/?locationId=qa-location");
    const evidence=JSON.parse(noteOptions.body);
    expect(evidence.relations).toEqual([{objectKey:"contact",recordId:"qa-contact"}]);expect(evidence.userId).toBe("qa-user");
    expect(evidence.body).toContain("Form Type: "+form_type);expect(evidence.body).toContain("Transactional SMS: Checkbox selected");expect(evidence.body).toContain("Marketing SMS: Not granted");
    expect(evidence.body).toContain("&lt;img src=x&gt;");expect(evidence.body).not.toContain("secret=private");expect(evidence.body).not.toContain("<img");
  });
  it("records missing checkbox and missing-phone selection separately",async()=>{
    noMatch();contact({phone:null});note();expect((await sendToGHL({...data,phone:undefined,smsMarketingConsent:true})).status).toBe("success");
    const body=JSON.parse(writes()[1][1].body).body;
    expect(body).toContain("Transactional SMS: Not collected");expect(body).toContain("Marketing SMS: Checkbox selected without a phone");
  });
  it.each(["email","phone"])("holds an existing %s and makes zero writes",async field=>{
    if(field==="phone")noMatch();
    mockedFetch.mockResolvedValueOnce(ack({contacts:[{id:"existing"}]}));
    expect((await sendToGHL(data)).status).toBe("review");expect(writes()).toHaveLength(0);
  });
  it.each(["timeout","403","malformed","unexpected pagination"])("holds uncertain lookup %s before any write",async issue=>{
    if(issue==="timeout")mockedFetch.mockRejectedValueOnce(new Error("synthetic"));
    else if(issue==="403")mockedFetch.mockResolvedValueOnce({ok:false,status:403});
    else if(issue==="malformed")mockedFetch.mockResolvedValueOnce(ack({contact:null}));
    else mockedFetch.mockResolvedValueOnce(ack({contacts:[],nextCursor:"synthetic"}));
    expect((await sendToGHL(data)).status).toBe("review");expect(writes()).toHaveLength(0);
  });
  it("holds unsupported phone and excessive escaped evidence before any lookup",async()=>{
    expect((await sendToGHL({...data,phone:"unknown ext 123"})).status).toBe("review");
    expect((await sendToGHL({...data,interests:Array(30).fill("&".repeat(1000))})).status).toBe("review");
    expect(mockedFetch).not.toHaveBeenCalled();
  });
  it.each(["timeout","502","400","missing ID","wrong location"])("holds create %s without retry or note",async issue=>{
    lookup();
    if(issue==="timeout")mockedFetch.mockRejectedValueOnce(new Error("synthetic"));
    else if(issue==="502"||issue==="400")mockedFetch.mockResolvedValueOnce({ok:false,status:Number(issue)});
    else if(issue==="missing ID")contact({id:null});
    else contact({locationId:"wrong"});
    expect((await sendToGHL(data)).status).not.toBe("success");expect(writes()).toHaveLength(1);
  });
  it.each([{dnd:false},{email:"wrong@example.invalid"},{phone:"+13035550101"}])("holds unconfirmed created identity/suppression %j",async over=>{
    lookup();contact(over);
    expect(await sendToGHL(data)).toMatchObject({status:"partial",contactId:"qa-contact"});expect(writes()).toHaveLength(1);
  });
  it.each(["timeout","502","missing ID","wrong relation","wrong author"])("holds note %s without retry",async issue=>{
    lookup();contact();
    if(issue==="timeout")mockedFetch.mockRejectedValueOnce(new Error("synthetic"));
    else if(issue==="502")mockedFetch.mockResolvedValueOnce({ok:false,status:502});
    else if(issue==="missing ID")note({id:null});
    else if(issue==="wrong relation")note({relations:[{objectKey:"contact",recordId:"wrong"}]});
    else note({userId:"wrong"});
    expect(await sendToGHL(data)).toMatchObject({status:"partial",contactId:"qa-contact"});expect(writes()).toHaveLength(2);
  });
});
