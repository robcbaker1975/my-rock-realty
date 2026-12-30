import nodemailer from "nodemailer";
import { sendToGHL, type GHLDiag } from "./_core/ghl";
import { escapeLeadHtml, formatLeadEvidence } from "./_core/leadEvidence";

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  type?: string;
  form_type?: string;
  interests: string[];
  message?: string;
  // Server-owned receipt metadata (never accepted as public input).
  receiptId?: string;
  serverReceivedAt?: string;
  receiptDurability?: "process" | "persistent";
  // Attribution fields
  source?: string;
  page_url?: string;
  page_title?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  referrer?: string;
  landing_page?: string;
  landing_referrer?: string;
  landing_utm_source?: string;
  landing_utm_medium?: string;
  landing_utm_campaign?: string;
  timestamp?: string;
  // Reported checkbox evidence only; not permission to initiate outreach.
  consentDisclosureVersion?: string;
  smsTransactionalConsent?: boolean; // MRR Transactional SMS Consent
  smsMarketingConsent?: boolean;     // MRR Marketing SMS Consent
}

export interface ContactResult {
  success: boolean;
  /** Internal-only: another channel needs reconciliation even when intake was accepted. */
  reconciliationRequired?: boolean;
  /** Legacy optional shape; never included in public results. */
  _diag?: {
    ghl: GHLDiag;
    emailAttempted: boolean;
    emailSuccess: boolean;
  };
}

/**
 * Resolve the best form type label from the payload.
 * Prefers form_type, falls back to type, then "General Inquiry".
 */
function resolveFormType(data: ContactFormData): string {
  return data.form_type || data.type || "General Inquiry";
}

/**
 * Build a nicely formatted plain-text email body from the contact form submission.
 */
function buildEmailBody(data: ContactFormData): string {
  return formatLeadEvidence(data);
}
function buildHtmlBody(text: string): string {
  const safe = escapeLeadHtml(text);
  return `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#292524"><h2 style="border-bottom:2px solid #C9A96E;padding-bottom:10px">My Rock Realty — Website Inquiry</h2><pre style="font-family:inherit;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5">${safe}</pre></div>`;
}
// Website manual intake has exactly one broker-controlled recipient.
// Permit a deliberately conservative ASCII mailbox, not address lists,
// display names, groups, comments, control characters or SMS fallbacks.
function directMailbox(value: unknown): string | undefined {
  if (typeof value !== "string" || /[\x00-\x1f\x7f]/.test(value)) return;
  const address = value.trim();
  if (address.length > 254) return;
  const parts = address.split("@");
  if (parts.length !== 2) return;
  const [local, domain] = parts;
  if (!local || local.length > 64 || !/^[A-Za-z0-9_%+.-]+$/.test(local) ||
      local.startsWith(".") || local.endsWith(".") || local.includes("..")) return;
  const labels = domain.split(".");
  if (labels.length < 2 || labels.some(label =>
      !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label))) return;
  return local + "@" + domain.toLowerCase();
}
function exactSmtpAcceptance(result: unknown, recipient: string): boolean {
  if (typeof result !== "object" || result === null) return false;
  const { accepted, rejected } = result as { accepted?: unknown; rejected?: unknown };
  return Array.isArray(accepted) && accepted.length === 1 &&
    directMailbox(accepted[0]) === recipient &&
    Array.isArray(rejected) && rejected.length === 0;
}

/** Accept only confirmed complete CRM capture or independent SMTP acceptance. */
export async function sendContactEmail(data: ContactFormData): Promise<ContactResult> {
  const smtpUserRaw = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const recipientRaw = process.env.CONTACT_EMAILS;
  const smtpUser = directMailbox(smtpUserRaw);
  const recipient = directMailbox(recipientRaw);
  const smtpConfigured = !!smtpUserRaw && !!smtpPass && !!recipientRaw?.trim();

  const formType = resolveFormType(data);
  const sourceLabel = data.source ? ` [${data.source}]` : "";
  const subjectLine = `New Lead: ${data.name} — ${formType}${sourceLabel}`.replace(/[\r\n]/g, " ").slice(0, 250);

  console.log("[Contact] Submission received");

  // Only independently controlled delivery channels are used.

  let ghlDiag: GHLDiag = { status: "skipped", reason: "not run" };
  try {
    ghlDiag = await sendToGHL(data);
    console.log(`[Contact] GHL handoff: status=${ghlDiag.status}`);
  } catch {
    ghlDiag = { status: "error", reason: "GHL outcome unconfirmed" };
    console.warn("[Contact] GHL handoff failed or could not be confirmed");
  }

  // CRM capture confirms contact and evidence-note acceptance. No automatic retry.
  const ghlAccepted =
    ghlDiag.status === "success" &&
    typeof ghlDiag.contactId === "string" &&
    ghlDiag.contactId.trim().length > 0;

  let emailSuccess = false;

  if (smtpUser && smtpPass && recipient) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      // A partial or uncertain provider write needs reconciliation, even when SMTP accepts.
      const text = buildEmailBody(data) + "\n\nCRM capture outcome: " + ghlDiag.status + (ghlDiag.status==="review"?" — "+ghlDiag.reason:"") + (["review","partial","error","failed"].includes(ghlDiag.status) ? " — reconcile before any retry or release." : " — review only.");
      const result = await transporter.sendMail({
        from: { name: "My Rock Realty", address: smtpUser },
        to: { name: "", address: recipient },
        envelope: { from: smtpUser, to: [recipient] },
        replyTo: data.email,
        subject: subjectLine,
        text,
        html: buildHtmlBody(text),
      });

      // SMTP acceptance is not proof of final inbox delivery.
      emailSuccess = exactSmtpAcceptance(result, recipient);
    } catch {
      console.warn("[Contact] Email failed or could not be confirmed");
    }
  } else {
    console.warn(smtpConfigured ? "[Contact] SMTP configuration held" : "[Contact] SMTP not configured");
  }

  const success = ghlAccepted || emailSuccess;
  console.log(`[Contact] Submission outcome: independentChannelAccepted=${success}`);
  const reconciliationRequired = ["review","partial","error","failed"].includes(ghlDiag.status) || (smtpConfigured && !emailSuccess);
  return success && reconciliationRequired ? { success, reconciliationRequired: true } : { success };
}
