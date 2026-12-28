/**
 * Website CRM capture boundary. Existing lead tags, suppression state, and
 * pipeline opportunities are not modified by this intake adapter.
 * Activation requires exact target, note author, scopes and dedupe review.
 */
import type { ContactFormData } from "../contact";
import { escapeLeadHtml, formatLeadEvidence } from "./leadEvidence";
import { classifyWebsiteInquiry } from "../../shared/websiteInquiry";
const GHL_API_VERSION = "2021-07-28";
const EXPECTED_ORIGIN = "https://services.leadconnectorhq.com";
export type GHLDiag =
  | { status: "skipped"; reason: string }
  | { status: "success"; contactId: string }
  | { status: "partial"; contactId: string; reason: string }
  | { status: "failed"; httpStatus: number }
  | { status: "error"; reason: string };
function validId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
}
export async function sendToGHL(data: ContactFormData): Promise<GHLDiag> {
  if (process.env.GHL_WEBSITE_CAPTURE_APPROVED !== "true") {
    return { status: "skipped", reason: "Website CRM capture is held pending approval" };
  }
  if(data.receiptDurability!=="persistent" || !/^[a-f0-9-]{36}$/.test(data.receiptId||"") || process.env.WEBSITE_RECEIPT_MODE!=="durable") {
    return {status:"skipped",reason:"Durable server receipt required"};
  }
  // A contact upsert itself can trigger remote workflows. A separately verified,
  // exact location and automation-isolation approval are mandatory.
  if(process.env.GHL_WEBSITE_AUTOMATION_ISOLATION_APPROVED !== "true" || classifyWebsiteInquiry(data.form_type,data.type)==="unknown_review") {
    return {status:"skipped",reason:"CRM automation isolation or inquiry category not approved"};
  }
  const apiBaseUrl = (process.env.GHL_API_BASE_URL || "").replace(/\/$/, "");
  const apiKey = process.env.GHL_API_KEY || "";
  const locationId = process.env.GHL_LOCATION_ID || "";
  const noteUserId = process.env.GHL_WEBSITE_NOTE_USER_ID || "";
  if (apiBaseUrl !== EXPECTED_ORIGIN || !apiKey || !validId(locationId) || locationId !== process.env.GHL_WEBSITE_APPROVED_LOCATION_ID || !validId(noteUserId)) {
    return { status: "skipped", reason: "Approved CRM configuration is incomplete" };
  }
  const [firstName, ...parts] = data.name.trim().split(/\s+/);
  const payload = {
    locationId, firstName, ...(parts.length ? { lastName: parts.join(" ") } : {}),
    email: data.email, ...(data.phone?.trim() ? { phone: data.phone.trim() } : {}),
  };
  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}`, Version: GHL_API_VERSION };
  const submit = (url: string, body: unknown) => fetch(url, {
    method: "POST", headers, body: JSON.stringify(body),
    redirect: "error", signal: AbortSignal.timeout(12000),
  });
  let contactId: string;
  try {
    const res = await submit(`${apiBaseUrl}/contacts/upsert`, payload);
    if (!res.ok) return { status: "failed", httpStatus: res.status };
    const result = await res.json() as { contact?: { id?: unknown } };
    if (!validId(result.contact?.id)) return { status: "error", reason: "Contact acknowledgement unconfirmed" };
    contactId = result.contact.id;
  } catch {
    return { status: "error", reason: "Contact outcome unconfirmed — no automatic retry" };
  }
  // Add separate evidence instead of replacing an existing contact note or
  // setting a consent/DND field. No tagging, opportunity, or outreach routing.
  try {
    const url = new URL(`${apiBaseUrl}/notes/`);
    url.searchParams.set("locationId", locationId);
    const res = await submit(url.toString(), {
      body: escapeLeadHtml(formatLeadEvidence(data)).replace(/\n/g, "<br>"), title: "Website inquiry — manual review",
      relations: [{ objectKey: "contact", recordId: contactId }], userId: noteUserId,
    });
    if (!res.ok) return { status: "partial", contactId, reason: "Note acknowledgement failed — review required" };
    const result = await res.json() as { id?: unknown; note?: { id?: unknown } };
    if (!validId(result.note?.id ?? result.id)) return { status: "partial", contactId, reason: "Note acknowledgement unconfirmed — review required" };
    return { status: "success", contactId };
  } catch {
    return { status: "partial", contactId, reason: "Note outcome unconfirmed — no automatic retry" };
  }
}
