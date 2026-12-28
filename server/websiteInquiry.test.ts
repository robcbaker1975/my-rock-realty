import { describe, expect, it } from "vitest";
import { agentInquiryDetails, agentInquiryType, AGENT_INTERESTS } from "../shared/agentRecruiting";
import { classifyWebsiteInquiry } from "../shared/websiteInquiry";
import { FORM_VARIANTS } from "../client/src/lib/formVariants";
import { formatLeadEvidence } from "./_core/leadEvidence";

describe("website manual-review inquiry routing contract", () => {
  it.each(Object.entries(FORM_VARIANTS))("recognizes existing variant %s", (_key,v) => {
    expect(classifyWebsiteInquiry(v.form_type)).not.toBe("unknown_review");
  });
  it.each([["General Relocation Inquiry","relocation"],["PCS Tour Support Inquiry","military_tour"],["Military Relocation","military_relocation"],["Agent Inquiry","recruiting"],["__proto__","unknown_review"],["release","unknown_review"]])("classifies %s", (input, expected) => {
    expect(classifyWebsiteInquiry(input)).toBe(expected);
  });
  it("uses the general relocation category and keeps marketing off for the new form", () => {
    const v = FORM_VARIANTS.relocation;
    expect(classifyWebsiteInquiry(v.form_type)).toBe("relocation");
    expect(v.fields.branch).toBe(false);
    expect(v.fields.baseDutyStation).toBe(false);
    expect(v.smsConsent.marketing).toBe(false);
    expect(formatLeadEvidence({name:"Synthetic",email:"qa@example.invalid",form_type:v.form_type, interests:["Move direction (self-reported): Outside Colorado","Destination (self-reported): Tulsa, OK"]})).toContain("manual review only");
  });
  it.each([["rental","rental_tour"],["pcsTour","military_tour"]] as const)("routes %s as inquiry only", (variant,category) => {
    const v=FORM_VARIANTS[variant];
    expect(classifyWebsiteInquiry(v.form_type)).toBe(category);
    expect(v.smsConsent.marketing).toBe(false);
    expect(v.successMessage).toContain("confirmed separately");
    const note=formatLeadEvidence({name:"Synthetic",email:"qa@example.invalid",form_type:v.form_type,interests:["Requested package (not booked): 2 Showing Days","Preferred area (self-reported): Denver"]});
    expect(note).toContain("Inquiry category (reported): "+category);
    expect(note).toContain("Requested package (not booked): 2 Showing Days");
    expect(note).toContain("manual review only");
    expect(note).toContain("Marketing SMS: Not collected");
  });
  it.each(AGENT_INTERESTS)("keeps agent interest %s review-only", (interest)=>{
    const type=agentInquiryType(interest);
    const note=formatLeadEvidence({name:"Synthetic",email:"qa@example.invalid",form_type:type,interests:agentInquiryDetails(interest,"Active Colorado license (self-reported)","Within 30 days")});
    expect(classifyWebsiteInquiry(type)).toBe(interest==="Website support only"?"agent_website":"recruiting");
    expect(note).toContain("manual review only");
    expect(note).toContain("independent verification required");
    expect(note).toContain(interest);
    expect(FORM_VARIANTS.agent.smsConsent.marketing).toBe(false);
  });
  it("does not treat malformed applicant choices as approval",()=>{
    expect(agentInquiryType("approve")).toBe("Agent Lead Generation");
    expect(agentInquiryDetails("approve","verified","deploy").every(x=>x.endsWith("Not provided"))).toBe(true);
  });
  it("does not upgrade an unknown explicit type from a conflicting alias", () => {
    expect(classifyWebsiteInquiry("force send","selling")).toBe("unknown_review");
  });
  it("keeps self-reported status and consent held", () => {
    const note=formatLeadEvidence({name:"Synthetic",email:"qa@example.invalid",form_type:"Seller Intake",interests:["Listing status (self-reported): Expired"],smsMarketingConsent:true});
    expect(note).toContain("Inquiry category (reported): seller");
    expect(note).toContain("manual review only");
    expect(note).toContain("not verified");
    expect(note).toContain("Checkbox selected without a phone");
  });
});
