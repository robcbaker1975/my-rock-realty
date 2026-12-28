/**
 * Website-origin recruiting intake only. No licensing, employment, CRM or
 * communication authority is granted by a choice or a successful inquiry.
 */
export const AGENT_INTERESTS = ["Brokerage affiliation","Website support only","Exploring both","Not sure yet"] as const;
export const AGENT_LICENSE_STATES = ["Active Colorado license (self-reported)","Licensed outside Colorado","Working toward licensure","Inactive or other","Prefer to discuss"] as const;
export const AGENT_TIMELINES = ["Within 30 days","1–3 months","3+ months","Exploring options"] as const;
const allowed = (choices: readonly string[], value: string) => choices.includes(value) ? value : "";
export function agentInquiryType(interest: string): string {
  return interest === "Website support only" ? "Agent Website Inquiry" : "Agent Lead Generation";
}
export function agentInquiryDetails(interest: string, license: string, timeline: string): string[] {
  return [
    "Agent interest (self-reported): " + (allowed(AGENT_INTERESTS,interest) || "Not provided"),
    "License status (self-reported; independent verification required): " + (allowed(AGENT_LICENSE_STATES,license) || "Not provided"),
    "Conversation timeframe (self-reported): " + (allowed(AGENT_TIMELINES,timeline) || "Not provided"),
  ];
}
