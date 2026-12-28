import { describe, expect, it, vi } from "vitest";
import { createInquiryReceiptGuard } from "./_core/inquiryReceipt";
import { readAttribution } from "../client/src/lib/leadMetadata";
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

describe("website receipt and attribution safeguards",()=>{
  const d={name:"Synthetic",email:"qa@example.invalid",interests:[]};
  it("keeps one server receipt across simultaneous submissions and exact replays",async()=>{
    const guard=createInquiryReceiptGuard();
    const send=vi.fn(async()=>({success:true}));
    await Promise.all([guard({...d,timestamp:"one"},send),guard({...d,timestamp:"two"},send)]);
    await guard(d,send);
    expect(send).toHaveBeenCalledTimes(1);
  });
  it("holds uncertain writes without retries and permits a new attempt only after expiry",async()=>{
    let time=1000;const guard=createInquiryReceiptGuard({now:()=>time,ttlMs:100,maxEntries:2});
    const send=vi.fn().mockRejectedValue(new Error("uncertain"));
    expect(await guard(d,send)).toEqual({success:false});time+=99;
    expect(await guard(d,send)).toEqual({success:false});
    expect(send).toHaveBeenCalledTimes(1);time++;
    await guard(d,send);expect(send).toHaveBeenCalledTimes(2);
  });
  it("holds new work at capacity instead of evicting a pending claim",async()=>{
    let resolve!:(v:{success:boolean})=>void;
    const guard=createInquiryReceiptGuard({maxEntries:1});
    const send=vi.fn(()=>new Promise<{success:boolean}>(r=>{resolve=r;}));
    const pending=guard(d,send);
    await Promise.resolve();
    expect(await guard({...d,email:"other@example.invalid"},send)).toEqual({success:false});
    expect(send).toHaveBeenCalledTimes(1);resolve({success:true});await pending;
  });
  it("treats a materially changed inquiry as distinct",async()=>{
    const guard=createInquiryReceiptGuard();
    const send=vi.fn(async()=>({success:true}));
    await guard(d,send);await guard({...d,message:"new question"},send);
    expect(send).toHaveBeenCalledTimes(2);
  });
  it("strips URL queries, credentials, fragments and external referrer paths",()=>{
    const result=readAttribution("https://user:secret@myrockhomes.com/selling?utm_source=partner&utm_campaign=winter&token=private#private","https://example.invalid/secret?private=1");
    expect(result).toEqual({page_url:"https://myrockhomes.com/selling",referrer:"https://example.invalid",utm_source:"partner",utm_medium:"",utm_campaign:"winter"});
  });
  it("retains receipt and campaign attribution with a single received timestamp",()=>{
    const note=formatLeadEvidence({...d,receiptId:"qa-receipt",serverReceivedAt:"2026-12-27T12:00:00Z",landing_page:"https://myrockhomes.com/?secret=hidden",landing_utm_campaign:"winter\nforged",landing_referrer:"https://example.invalid/private"});
    expect(note).toContain("Website receipt ID: qa-receipt");
    expect(note).toContain("Server received: 2026-12-27T12:00:00Z");
    expect(note).toContain("Landing UTM Campaign: winter forged");
    expect(note).not.toContain("secret=hidden");
    expect(note).not.toContain("/private");
  });
});
