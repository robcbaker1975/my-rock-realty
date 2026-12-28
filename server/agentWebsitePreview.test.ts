import { describe, it, expect } from "vitest";
import { agentWebsiteProfileSchema, enabledPresentationFeatures, PREVIEW_CAPABILITIES, accessibleInk, colorContrast, SITE_ADDONS } from "../shared/agentWebsite";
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
    }
    expect(PREVIEW_CSP).toContain("connect-src 'none'");
    expect(PREVIEW_CSP).toContain("form-action 'none'");
  });
});