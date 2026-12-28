import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import nodemailer from "nodemailer";
import { notifyOwner } from "./_core/notification";
import { sendToGHL } from "./_core/ghl";
import { sendContactEmail } from "./contact";

const { sendMail } = vi.hoisted(() => ({ sendMail: vi.fn() }));
vi.mock("nodemailer", () => ({
  default: { createTransport: vi.fn(() => ({ sendMail })) },
}));
vi.mock("./_core/notification", () => ({ notifyOwner: vi.fn() }));
vi.mock("./_core/ghl", () => ({ sendToGHL: vi.fn() }));

const data = { name: "Synthetic Tester", email: "qa@example.invalid", interests: [] };

describe("independent contact delivery acknowledgement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("SMTP_USER", "");
    vi.stubEnv("SMTP_PASS", "");
    vi.stubEnv("CONTACT_EMAILS", "broker@example.invalid");
    vi.stubEnv("STAGING_DIAG", "false");
    vi.mocked(notifyOwner).mockResolvedValue(false);
    vi.mocked(sendToGHL).mockResolvedValue({ status: "skipped", reason: "not configured" });
    sendMail.mockResolvedValue({ accepted: [] });
  });

  afterEach(() => {
    expect(notifyOwner).not.toHaveBeenCalled();
    vi.unstubAllEnvs();
  });

  it("holds when every independent channel is unavailable", async () => {
    expect(await sendContactEmail(data)).toEqual({ success: false });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("never attempts the retired notification even if it would accept", async () => {
    vi.mocked(notifyOwner).mockResolvedValue(true);
    expect(await sendContactEmail(data)).toEqual({ success: false });
  });

  it("accepts a confirmed CRM contact and evidence note when SMTP is missing", async () => {
    vi.mocked(sendToGHL).mockResolvedValue({ status: "success", contactId: "synthetic-contact" });
    expect(await sendContactEmail(data)).toEqual({ success: true });
  });

  it("preserves confirmed CRM capture even if SMTP fails", async () => {
    vi.stubEnv("SMTP_USER", "qa@example.invalid");
    vi.stubEnv("SMTP_PASS", "synthetic-only");
    vi.mocked(sendToGHL).mockResolvedValue({ status: "success", contactId: "synthetic-contact" });
    sendMail.mockRejectedValue(new Error("mock failure"));
    expect(await sendContactEmail(data)).toEqual({ success: true, reconciliationRequired:true });
  });

  it("accepts SMTP provider acknowledgement even if CRM throws", async () => {
    vi.stubEnv("SMTP_USER", "qa@example.invalid");
    vi.stubEnv("SMTP_PASS", "synthetic-only");
    vi.mocked(sendToGHL).mockRejectedValue(new Error("mock timeout"));
    sendMail.mockResolvedValue({ accepted: ["broker@example.invalid"] });
    expect(await sendContactEmail(data)).toEqual({ success: true, reconciliationRequired:true });
  });

  it("does not accept an empty SMTP acknowledgement or empty contact ID", async () => {
    vi.stubEnv("SMTP_USER", "qa@example.invalid");
    vi.stubEnv("SMTP_PASS", "synthetic-only");
    vi.mocked(sendToGHL).mockResolvedValue({ status: "success", contactId: "" });
    sendMail.mockResolvedValue({ accepted: [] });
    expect(await sendContactEmail(data)).toEqual({ success: false });
  });

  it("does not confirm a partial CRM write when email is unavailable", async () => {
    vi.mocked(sendToGHL).mockResolvedValue({ status: "partial", contactId: "qa-contact", reason: "synthetic failure" });
    vi.stubEnv("STAGING_DIAG", "true");
    expect(await sendContactEmail(data)).toEqual({ success: false });
  });
  it("accepts independent SMTP despite a partial CRM write and encodes untrusted HTML", async () => {
    vi.stubEnv("SMTP_USER", "qa@example.invalid");
    vi.stubEnv("SMTP_PASS", "synthetic-only");
    vi.stubEnv("STAGING_DIAG", "true");
    vi.mocked(sendToGHL).mockResolvedValue({ status: "partial", contactId: "qa-contact", reason: "synthetic failure" });
    sendMail.mockResolvedValue({ accepted: ["broker@example.invalid"] });
    expect(await sendContactEmail({...data, name: "Synthetic\r\nTester", message:"<img src=x>", smsMarketingConsent:false})).toEqual({success:true,reconciliationRequired:true});
    const email = sendMail.mock.calls[0][0];
    expect(email.html).toContain("&lt;img src=x&gt;");
    expect(email.html).not.toContain("<img");
    expect(email.text).toContain("Marketing SMS: Not granted");
    expect(email.text).toContain("CRM capture outcome: partial — reconcile before any retry or release.");
    expect(email.subject).not.toMatch(/[\r\n]/);
  });
  it("accepts broker email for an existing-contact hold without treating CRM as accepted",async()=>{
    vi.stubEnv("SMTP_USER","qa@example.invalid");vi.stubEnv("SMTP_PASS","synthetic-only");
    vi.mocked(sendToGHL).mockResolvedValue({status:"review",reason:"Existing or ambiguous contact requires manual identity review"});
    sendMail.mockResolvedValue({accepted:["broker@example.invalid"]});
    expect(await sendContactEmail(data)).toEqual({success:true,reconciliationRequired:true});
    expect(sendMail.mock.calls[0][0].text).toContain("Existing or ambiguous contact requires manual identity review");
  });
  it("never falls back to an unconfigured recipient", async () => {
    vi.stubEnv("SMTP_USER", "qa@example.invalid");
    vi.stubEnv("SMTP_PASS", "synthetic-only");
    vi.stubEnv("CONTACT_EMAILS", "");
    expect(await sendContactEmail(data)).toEqual({success:false});
    expect(sendMail).not.toHaveBeenCalled();
  });
});
