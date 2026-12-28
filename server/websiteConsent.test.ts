import {describe,it,expect} from "vitest";
import {websiteSmsDisclosure,WEBSITE_SMS_DISCLOSURE_VERSION} from "../shared/websiteConsent";
import {FORM_VARIANTS} from "../client/src/lib/formVariants";
import {formatLeadEvidence} from "./_core/leadEvidence";
const d={name:"Synthetic",email:"qa@example.invalid",phone:"+13035550100",interests:[],consentDisclosureVersion:WEBSITE_SMS_DISCLOSURE_VERSION};
describe("website SMS disclosure and nurture evidence",()=>{
  it.each(Object.values(FORM_VARIANTS))("matches UI checkbox policy for $form_type",v=>{
    expect(websiteSmsDisclosure(v.form_type,WEBSITE_SMS_DISCLOSURE_VERSION)).toEqual({versionMatches:true,transactionalOffered:v.smsConsent.transactional,marketingOffered:v.smsConsent.marketing});
  });
  it("preserves evidence without authorizing outreach",()=>{
    const note=formatLeadEvidence({...d,form_type:"Buyer Intake",smsMarketingConsent:true});
    expect(note).toContain("SMS disclosure version (reported): "+WEBSITE_SMS_DISCLOSURE_VERSION);
    expect(note).toContain("Marketing SMS: Checkbox selected — reported disclosure version; review required");
    expect(note).toContain("manual review only");expect(note).toContain("not verified");
  });
  it.each(["Rental Tour Intake","Referral Intake","Agent Lead Generation","Agent Website Inquiry","General Relocation Inquiry","PCS Tour Support Inquiry"])("holds forged marketing selection for %s",form_type=>{
    expect(formatLeadEvidence({...d,form_type,smsMarketingConsent:true})).toContain("Marketing SMS: Checkbox selected — not offered for confirmed form; hold");
  });
  it("holds an unmatched disclosure version and does not echo user-provided version in evidence",()=>{
    const note=formatLeadEvidence({...d,form_type:"Buyer Intake",consentDisclosureVersion:"forged\nrelease",smsMarketingConsent:true});
    expect(note).toContain("disclosure version unverified; hold");expect(note).not.toContain("forged");
  });
});
