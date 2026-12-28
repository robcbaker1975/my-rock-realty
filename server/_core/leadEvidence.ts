import type { ContactFormData } from "../contact";
import { websiteSmsDisclosure, WEBSITE_SMS_DISCLOSURE_VERSION } from "../../shared/websiteConsent";
import { classifyWebsiteInquiry, WEBSITE_INQUIRY_VERSION } from "../../shared/websiteInquiry";

function safeLocation(value?: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    return url.origin + url.pathname;
  } catch { return undefined; }
}
// Attribution is reported evidence, not trusted instructions. Keep metadata on one line.
function oneLine(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g," ").trim().slice(0,2048);
}
function referrerOrigin(value?:string):string|undefined {
  const location=safeLocation(value);
  return location ? new URL(location).origin : undefined;
}
function reportedConsent(value: boolean | undefined, phone: string|undefined, offered:boolean, versionMatches:boolean) {
  if (value === undefined) return "Not collected";
  if (!value) return "Not granted";
  if(!phone?.trim())return "Checkbox selected without a phone — hold";
  if(!offered)return "Checkbox selected — not offered for confirmed form; hold";
  return versionMatches?"Checkbox selected — reported disclosure version; review required":"Checkbox selected — disclosure version unverified; hold";
}
export function formatLeadEvidence(data: ContactFormData): string {
  const disclosure=websiteSmsDisclosure(data.form_type, data.consentDisclosureVersion);
  const lines = [
    "WEBSITE INQUIRY — REVIEW BEFORE AUTOMATED OUTREACH",
    `Intake schema: ${WEBSITE_INQUIRY_VERSION}`,
    `Website receipt ID: ${data.receiptId || "Not assigned (legacy/direct test)"}`,
    `Receipt durability: ${data.receiptDurability || "unverified"}`,
    `Inquiry category (reported): ${classifyWebsiteInquiry(data.form_type, data.type)}`,
    "Release: manual review only; no CRM stage or campaign authorization.",
    `Form Type: ${data.form_type || data.type || "General Inquiry"}`,
    `Name: ${data.name}`, `Email: ${data.email}`, `Phone: ${data.phone || "Not supplied"}`,
    `SMS disclosure version (reported): ${disclosure.versionMatches?WEBSITE_SMS_DISCLOSURE_VERSION:"unverified or legacy"}`,
    `Transactional SMS: ${reportedConsent(data.smsTransactionalConsent, data.phone, disclosure.transactionalOffered, disclosure.versionMatches)}`,
    `Marketing SMS: ${reportedConsent(data.smsMarketingConsent, data.phone, disclosure.marketingOffered, disclosure.versionMatches)}`,
    "DNC and channel eligibility: not verified by this form.",
    `Server received: ${data.serverReceivedAt || new Date().toISOString()}`,
  ];
  const fields = [
    ["Source", data.source], ["Page URL", safeLocation(data.page_url)], ["Page title", data.page_title],
    ["UTM Source", data.utm_source], ["UTM Medium", data.utm_medium], ["UTM Campaign", data.utm_campaign],
    ["Referrer origin", referrerOrigin(data.referrer)], ["Browser submitted (reported)", data.timestamp],
    ["Landing page (reported)",safeLocation(data.landing_page)], ["Landing referrer origin",referrerOrigin(data.landing_referrer)],
    ["Landing UTM Source",data.landing_utm_source], ["Landing UTM Medium",data.landing_utm_medium], ["Landing UTM Campaign",data.landing_utm_campaign],
  ];
  for (const [label, value] of fields) if (value) lines.push(`${label}: ${oneLine(value)}`);
  if (data.interests?.length) lines.push("", "Form details:", ...data.interests);
  if (data.message) lines.push("", "Message:", data.message);
  return lines.join("\n");
}

/** Encode all submitted text before a provider renders it as HTML. */
export function escapeLeadHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
