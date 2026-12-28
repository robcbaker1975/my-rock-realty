/**
 * Website-origin inquiry categories. This is NOT the Atlas expired-listing
 * contract, a CRM field map, or authorization to send a message.
 */
export const WEBSITE_INQUIRY_VERSION = "website-inquiry.v1";
const known: Record<string, string> = {
  "buyer intake":"buyer", "buying":"buyer",
  "seller intake":"seller", "selling":"seller",
  "pcs relocation":"military_relocation", "military relocation":"military_relocation",
  "pcs tour support inquiry":"military_tour",
  "rental tour intake":"rental_tour", "rental":"rental_tour",
  "workshop intake":"workshop", "workshop":"workshop",
  "referral intake":"referral", "referral":"referral",
  "coaching intake":"coaching",
  "agent lead generation":"recruiting", "agent inquiry":"recruiting",
  "agent website inquiry":"agent_website",
  "general relocation inquiry":"relocation", "relocating":"relocation",
  "general inquiry":"general", "land":"general"
};
export function classifyWebsiteInquiry(formType?: string, type?: string): string {
  const key = (formType?.trim() || type?.trim() || "general inquiry").toLowerCase();
  return Object.prototype.hasOwnProperty.call(known, key) ? known[key] : "unknown_review";
}
