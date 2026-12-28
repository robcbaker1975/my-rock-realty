import type { ContactFormData } from "../contact";
import { classifyWebsiteInquiry, WEBSITE_INQUIRY_VERSION } from "../../shared/websiteInquiry";

function safeLocation(value?: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    return url.origin + url.pathname;
  } catch { return undefined; }
}
function reportedConsent(value: boolean | undefined, phone?: string) {
  if (value === undefined) return "Not collected";
  if (!value) return "Not granted";
  return phone?.trim() ? "Checkbox selected — review required" : "Checkbox selected without a phone — hold";
}
export function formatLeadEvidence(data: ContactFormData): string {
  const lines = [
    "WEBSITE INQUIRY — REVIEW BEFORE AUTOMATED OUTREACH",
    `Intake schema: ${WEBSITE_INQUIRY_VERSION}`,
    `Inquiry category (reported): ${classifyWebsiteInquiry(data.form_type, data.type)}`,
    "Release: manual review only; no CRM stage or campaign authorization.",
    `Form Type: ${data.form_type || data.type || "General Inquiry"}`,
    `Name: ${data.name}`, `Email: ${data.email}`, `Phone: ${data.phone || "Not supplied"}`,
    `Transactional SMS: ${reportedConsent(data.smsTransactionalConsent, data.phone)}`,
    `Marketing SMS: ${reportedConsent(data.smsMarketingConsent, data.phone)}`,
    "DNC and channel eligibility: not verified by this form.",
    `Server received: ${new Date().toISOString()}`,
  ];
  const fields = [
    ["Source", data.source], ["Page URL", safeLocation(data.page_url)], ["Page title", data.page_title],
    ["UTM Source", data.utm_source], ["UTM Medium", data.utm_medium], ["UTM Campaign", data.utm_campaign],
    ["Referrer", safeLocation(data.referrer)], ["Browser submitted (reported)", data.timestamp],
  ];
  for (const [label, value] of fields) if (value) lines.push(`${label}: ${value}`);
  if (data.interests?.length) lines.push("", "Form details:", ...data.interests);
  if (data.message) lines.push("", "Message:", data.message);
  return lines.join("\n");
}

/** Encode all submitted text before a provider renders it as HTML. */
export function escapeLeadHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
