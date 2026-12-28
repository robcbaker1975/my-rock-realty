import { describe, expect, it } from "vitest";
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
