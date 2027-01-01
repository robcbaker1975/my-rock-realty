import { describe, it, expect } from "vitest";
import { agentWebsiteProfileSchema, enabledPresentationFeatures, PREVIEW_CAPABILITIES, accessibleInk, colorContrast, SITE_ADDONS, prepareAgentSiteReview, prepareBrokerageAgentDomain } from "../shared/agentWebsite";
import { getPreviewProfile, renderAgentWebsitePreview, PREVIEW_CSP } from "./agentWebsitePreview";
const a=getPreviewProfile("myrock-agent")!, b=getPreviewProfile("alternate-brand")!;
describe("agent website template foundation",()=>{
  it("resolves only explicit synthetic profiles, with isolated identities",()=>{
    expect(a.siteId).not.toBe(b.siteId);expect(a.brokerageId).not.toBe(b.brokerageId);
    expect(getPreviewProfile("unknown")).toBeUndefined();
    expect(getPreviewProfile("__proto__")).toBeUndefined();
  });
  it("exposes core features for both and independent optional features",()=>{
    const first=renderAgentWebsitePreview(a),second=renderAgentWebsitePreview(b);
    for(const h of [first,second]){expect(h).toContain('data-feature="buying"');expect(h).toContain('data-feature="selling"');}
    expect(first).toContain('data-feature="idxSearch"');
    expect(first).toContain('data-feature="sellerStrategy"');
    expect(second).not.toContain('data-feature="idxSearch"');
    expect(second).not.toContain('data-feature="marketGuides"');
    expect(second).toContain('data-feature="referral"');
    expect(first).not.toContain(b.brokerageName);
    expect(second).not.toContain(a.brokerageName);
  });
  it("allows tier composition and ala carte options without activating integrations",()=>{
    const starter=enabledPresentationFeatures({tier:"starter",addons:["idxSearch"]});
    expect([...starter]).toEqual(["idxSearch"]);
    const signature=enabledPresentationFeatures({tier:"signature",addons:["idxSearch"]});
    expect(signature.size).toBe(SITE_ADDONS.length);
    expect(Object.values(PREVIEW_CAPABILITIES).every(v=>v===false)).toBe(true);
  });
  it("escapes profile content and disallows unapproved asset and style inputs",()=>{
    const injected={...a,agentName:'<script>alert("x")</script>'};
    const html=renderAgentWebsitePreview(injected);
    expect(html).not.toContain('<script>alert(');
    expect(html).toContain('&lt;script&gt;');
    for(const heroImage of ["https://example.invalid/evil.jpg","/media/../private.jpg","//example.invalid/x.jpg","/media/test.svg"])
      expect(agentWebsiteProfileSchema.safeParse({...a,branding:{...a.branding,heroImage}}).success).toBe(false);
    expect(agentWebsiteProfileSchema.safeParse({...a,branding:{...a.branding,primary:"red;url(evil)"}}).success).toBe(false);
    expect(agentWebsiteProfileSchema.safeParse({...a,addons:["referral","referral"]}).success).toBe(false);
    expect(agentWebsiteProfileSchema.safeParse({...a,crmToken:"never"}).success).toBe(false);
  });
  it.each([a,b])("passes brand color contrast for $slug",p=>{
    for(const color of [p.branding.primary,p.branding.accent,p.branding.surface])
      expect(colorContrast(color,accessibleInk(color))).toBeGreaterThanOrEqual(4.5);
  });
  it("keeps preview disconnected, nonindexable and no external SDKs",()=>{
    for(const p of [a,b]){
      const h=renderAgentWebsitePreview(p);
      expect(h).toContain('name="robots" content="noindex,nofollow,noarchive"');
      expect(h).toContain("Nothing was sent or saved");
      expect(h).not.toMatch(/leadconnector|googletagmanager|mbb2\.com|<iframe/i);
      expect(h).not.toContain("/api/trpc");
      expect(h).not.toMatch(/<form\b|\bformaction=|\baction=|type="submit"|method="post"/i);
      expect(h).toContain('id="preview-inquiry" role="group"');
      for(const id of ["preview-name","preview-email","preview-intent","preview-message","preview-test"]){
        expect(h).toMatch(new RegExp('<(?:input|select|textarea|button)\\b[^>]*id="'+id+'"[^>]*\\bdisabled\\b'));
      }
      expect(h).toContain('id="preview-test" type="button" disabled');
      expect(h).toContain("Preview unavailable until the local script is ready. No submission is possible.");
      expect(h).not.toMatch(/\b(?:localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest|fetch)\b/);
    }
    expect(PREVIEW_CSP).toContain("connect-src 'none'");
    expect(PREVIEW_CSP).toContain("form-action 'none'");
  });
});
describe("agent website provisioning review (not activation)",()=>{
  const context={approvedBrokerageId:a.brokerageId,approvedBrokerageName:a.brokerageName,approvedTier:a.tier,approvedAddons:a.addons,approvedAssets:[a.branding.heroImage,a.branding.logo!],identityAndLicenseReviewed:true,reservedSlugs:["admin","api"],existingSites:[b]};
  it("returns a manual review package without live capabilities",()=>{
    const result=prepareAgentSiteReview(a,context);
    expect(result.status).toBe("ready_for_manual_review");
    if(result.status==="ready_for_manual_review")expect(Object.values(result.capabilities).every(x=>x===false)).toBe(true);
  });
  it.each([
    [{...a,brokerageId:"other"},context,"brokerage_or_identity_review"],
    [a,{...context,identityAndLicenseReviewed:false},"brokerage_or_identity_review"],
    [a,{...context,approvedAssets:[]},"asset_approval"],
    [a,{...context,approvedAddons:[]},"feature_approval"],
    [a,{...context,approvedTier:"starter" as const},"feature_approval"],
    [a,{...context,existingSites:[{siteId:b.siteId,slug:a.slug}]},"site_or_slug_conflict"],
    [a,{...context,existingSites:[{siteId:a.siteId,slug:b.slug}]},"site_or_slug_conflict"],
    [{...a,slug:"admin"},context,"site_or_slug_conflict"],
    [{...a,crmToken:"synthetic"} ,context,"invalid_profile"],
  ] as const)("holds a conflicting or unapproved profile (%#)",(input,ctx,reason)=>{
    expect(prepareAgentSiteReview(input,ctx)).toMatchObject({status:"held",reasons:expect.arrayContaining([reason])});
  });
});

describe("internal brokerage agent domain review",()=>{
  const context={approvedBrokerageId:a.brokerageId,approvedBrokerageName:a.brokerageName,approvedTier:a.tier,approvedAddons:a.addons,approvedAssets:[a.branding.heroImage,a.branding.logo!],identityAndLicenseReviewed:true,reservedSlugs:[],existingSites:[b]};
  const domains={approvedBrokerageId:a.brokerageId,root:"example.invalid",rootOwnershipReviewed:true,registeredHosts:[]};
  it("proposes a separate agent hostname without publishing or claiming it",()=>{
    expect(prepareBrokerageAgentDomain(a,context,domains)).toMatchObject({status:"ready_for_manual_review",proposedHost:"myrock-agent.example.invalid",domainReserved:false,publicationApproved:false});
  });
  it.each(["www","api","admin","mail","crm","staging","bad-","a".repeat(64)])("holds reserved or invalid DNS slug %s",slug=>{
    expect(prepareBrokerageAgentDomain({...a,slug},context,domains)).toMatchObject({status:"held"});
  });
  it.each(["https://example.invalid","*.example.invalid","example.invalid/path","127.0.0.1","example.invalid:443"])("holds non-domain root %s",root=>{
    expect(prepareBrokerageAgentDomain(a,context,{...domains,root})).toMatchObject({status:"held"});
  });
  it("holds unverified or cross-brokerage roots and canonical collisions",()=>{
    for(const d of [{...domains,rootOwnershipReviewed:false},{...domains,approvedBrokerageId:"other"},{...domains,registeredHosts:["MYROCK-AGENT.EXAMPLE.INVALID."]}])expect(prepareBrokerageAgentDomain(a,context,d)).toMatchObject({status:"held"});
  });
});
