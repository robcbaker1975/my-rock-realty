import { z } from "zod";

export const SITE_TIERS = ["starter","growth","signature"] as const;
export const SITE_ADDONS = ["marketGuides","buyerEducation","relocation","sellerStrategy","valuationInquiry","idxSearch","referral"] as const;
export type SiteTier = typeof SITE_TIERS[number];
export type SiteAddon = typeof SITE_ADDONS[number];
const tierFeatures: Record<SiteTier, readonly SiteAddon[]> = {
  starter: [],
  growth: ["marketGuides","buyerEducation","relocation"],
  signature: ["marketGuides","buyerEducation","relocation","sellerStrategy","valuationInquiry","referral"],
};
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const asset = z.string().regex(/^\/(?:media\/[a-zA-Z0-9_-]+\.(?:webp|jpg|jpeg|png)|colorado-mountain-road-hero\.webp|logo-light\.png)$/);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
const RESERVED_BROKERAGE_SLUGS=new Set(["www","api","admin","mail","smtp","ftp","crm","portal","login","auth","billing","support","assets","static","status","app","dashboard","idx","dev","staging","test"]);
const dnsLabel=/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const text = (max: number) => z.string().trim().min(1).max(max);

export const agentWebsiteProfileSchema = z.object({
  schemaVersion: z.literal("agent-website.v1"),
  siteId: id,
  brokerageId: id,
  slug: id,
  agentName: text(100),
  brokerageName: text(120),
  licenseLabel: text(120),
  headline: text(140),
  intro: text(400),
  biography: text(1000),
  markets: z.array(text(80)).min(1).max(12),
  branding: z.object({
    primary: color, accent: color, surface: color,
    heroImage: asset, heroAlt: text(180), logo: asset.optional(), portrait: asset.optional(),
  }).strict(),
  tier: z.enum(SITE_TIERS),
  addons: z.array(z.enum(SITE_ADDONS)).max(SITE_ADDONS.length).refine(a=>new Set(a).size===a.length,"Duplicate addon"),
}).strict();

export type AgentWebsiteProfile = z.infer<typeof agentWebsiteProfileSchema>;
export function enabledPresentationFeatures(profile: Pick<AgentWebsiteProfile,"tier"|"addons">): ReadonlySet<SiteAddon> {
  return new Set([...tierFeatures[profile.tier],...profile.addons]);
}
// Presentation entitlements are not integration authorization or billing state.
export const PREVIEW_CAPABILITIES = Object.freeze({
  leadDelivery: false, idx: false, messaging: false, analytics: false,
  billing: false, customDomains: false, indexing: false,
});
export function colorContrast(a: string,b: string): number {
  const luminance=(hex:string)=>{
    const channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
    return 0.2126*channels[0]+0.7152*channels[1]+0.0722*channels[2];
  };
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
}
export function accessibleInk(background: string): string {
  return colorContrast(background,"#000000")>=colorContrast(background,"#FFFFFF")?"#000000":"#FFFFFF";
}

/** Pure review preparation. No registry writes, domain claims, billing, or integrations.
 * Caller must provide broker-approved evidence from a restricted system; this function
 * validates consistency, not the truth or authenticity of the supplied evidence.
 */
export type AgentSiteReviewContext = {
  approvedBrokerageId:string;
  approvedBrokerageName:string;
  approvedTier:SiteTier;
  approvedAddons:readonly SiteAddon[];
  approvedAssets:readonly string[];
  identityAndLicenseReviewed:boolean;
  reservedSlugs:readonly string[];
  existingSites:readonly Pick<AgentWebsiteProfile,"siteId"|"slug">[];
};
export function prepareAgentSiteReview(input:unknown,context:AgentSiteReviewContext) {
  const parsed=agentWebsiteProfileSchema.safeParse(input);
  if(!parsed.success) return {status:"held" as const,reasons:["invalid_profile"]};
  const profile=parsed.data;
  const reasons:string[]=[];
  if(profile.brokerageId!==context.approvedBrokerageId || profile.brokerageName!==context.approvedBrokerageName || !context.identityAndLicenseReviewed) reasons.push("brokerage_or_identity_review");
  if(profile.tier!==context.approvedTier || profile.addons.some(a=>!context.approvedAddons.includes(a))) reasons.push("feature_approval");
  if(context.existingSites.some(x=>x.siteId===profile.siteId || x.slug===profile.slug) || context.reservedSlugs.includes(profile.slug) || RESERVED_BROKERAGE_SLUGS.has(profile.slug) || !dnsLabel.test(profile.slug)) reasons.push("site_or_slug_conflict");
  for(const path of [profile.branding.heroImage,profile.branding.logo,profile.branding.portrait]) {
    if(path && !context.approvedAssets.includes(path)) {reasons.push("asset_approval");break;}
  }
  if(reasons.length) return {status:"held" as const,reasons};
  return {status:"ready_for_manual_review" as const,profile,features:Array.from(enabledPresentationFeatures(profile)),capabilities:PREVIEW_CAPABILITIES};
}

/** Review-only internal agent subdomain proposal after profile validation. Root
 * ownership/usage must be independently verified; nothing is reserved, served,
 * published or mapped to CRM by this function. External domains remain separate.
 */
export function prepareBrokerageAgentDomain(input:unknown,context:AgentSiteReviewContext,domains:{
  approvedBrokerageId:string; root:string; rootOwnershipReviewed:boolean;
  registeredHosts:readonly string[];
}) {
  const review=prepareAgentSiteReview(input,context);
  if(review.status==="held")return review;
  const root=domains.root.trim().toLowerCase();
  if(!domains.rootOwnershipReviewed || domains.approvedBrokerageId!==review.profile.brokerageId || !root.includes(".") || root.length>253 || !root.split(".").every(label=>dnsLabel.test(label)) || !/^[a-z]{2,63}$/.test(root.split(".").at(-1)||""))return {status:"held" as const,reasons:["domain_root_review"]};
  const proposedHost=review.profile.slug+"."+root;
  if(proposedHost.length>253 || domains.registeredHosts.some(host=>host.trim().toLowerCase().replace(/\.$/,"")===proposedHost))return {status:"held" as const,reasons:["domain_conflict"]};
  return {...review,proposedHost,domainReserved:false,publicationApproved:false};
}
