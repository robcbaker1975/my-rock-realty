import { createHash } from "node:crypto";
import {
  agentWebsiteProfileSchema, enabledPresentationFeatures, accessibleInk,
  type AgentWebsiteProfile, type SiteAddon
} from "../shared/agentWebsite";

const fixtures: readonly AgentWebsiteProfile[] = [
  agentWebsiteProfileSchema.parse({
    schemaVersion:"agent-website.v1", siteId:"demo-myrock", brokerageId:"demo-myrock-brokerage",
    slug:"myrock-agent", agentName:"Sample Colorado Agent", brokerageName:"My Rock Realty, LLC",
    licenseLabel:"Demo profile — license not verified",
    headline:"Find your next place in Colorado.",
    intro:"Local guidance, a thoughtful home search and a straightforward selling plan. Start with a conversation about what matters most to you.",
    biography:"This example shows how an agent can introduce their experience, approach to real estate and service areas without changing the shared website engine.",
    markets:["Parker","Castle Rock","Denver Metro","Douglas County"],
    branding:{ primary:"#292524",accent:"#C9A96E",surface:"#F5F0EB",heroImage:"/media/denver-aerial.jpg",heroAlt:"Denver skyline and surrounding neighborhoods",logo:"/logo-light.png" },
    tier:"growth",addons:["idxSearch","sellerStrategy"],
  }),
  agentWebsiteProfileSchema.parse({
    schemaVersion:"agent-website.v1",siteId:"demo-other",brokerageId:"demo-other-brokerage",
    slug:"alternate-brand",agentName:"Sample Mountain Agent",brokerageName:"Example Brokerage (fictional)",
    licenseLabel:"Demo profile — license not verified",
    headline:"Make your next move with confidence.",
    intro:"Explore Colorado communities, clarify your buying priorities and build a plan for your next move.",
    biography:"A second fictional profile demonstrates independent branding, markets, biography and optional website features using exactly the same components.",
    markets:["Colorado Springs","Monument","Woodland Park"],
    branding:{primary:"#153C3B",accent:"#BCE2A4",surface:"#EAF1EC",heroImage:"/colorado-mountain-road-hero.webp",heroAlt:"Colorado mountain road landscape"},
    tier:"starter",addons:["referral"],
  }),
];
export function getPreviewProfile(slug:string): AgentWebsiteProfile | undefined {
  const found=fixtures.find(p=>p.slug===slug);
  return found ? agentWebsiteProfileSchema.parse(found) : undefined;
}
const esc = (value:string) => value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const featureCards: Partial<Record<SiteAddon,{heading:string;body:string;intent:string}>> = {
  buyerEducation:{heading:"Buyer resources",body:"Understand your priorities, financing questions and the home-buying process.",intent:"Buyer education"},
  relocation:{heading:"Relocation support",body:"Talk through timing, locations and moving logistics before your search.",intent:"Relocation"},
  sellerStrategy:{heading:"Seller strategy",body:"Discuss presentation, positioning and a plan tailored to your property.",intent:"Seller strategy"},
  valuationInquiry:{heading:"Home value consultation",body:"Request a property-specific pricing discussion rather than an automated valuation promise.",intent:"Home value consultation"},
  referral:{heading:"Moving outside the area?",body:"Ask about a referral to a real estate professional in your destination market.",intent:"Agent referral"},
};
const previewScript = [
  // No native form owner, submit control or action URL, even if this script never runs.
  "(()=>{const name=document.getElementById('preview-name'),email=document.getElementById('preview-email'),intent=document.getElementById('preview-intent'),message=document.getElementById('preview-message'),button=document.getElementById('preview-test'),result=document.getElementById('preview-result');",
  "document.querySelectorAll('[data-intent]').forEach(link=>link.addEventListener('click',()=>{intent.value=link.dataset.intent;}));",
  "button.addEventListener('click',()=>{if(!name.reportValidity()||!email.reportValidity())return;name.value='';email.value='';intent.selectedIndex=0;message.value='';result.textContent='Preview completed. Nothing was sent or saved.';});",
  "result.textContent='Ready for fictional details only.';[name,email,intent,message,button].forEach(control=>{control.disabled=false;});})();"
].join("\n");
export const PREVIEW_CSP = "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'sha256-"+
  createHash("sha256").update(previewScript).digest("base64")+"'; form-action 'none'; connect-src 'none'; base-uri 'none'; frame-ancestors 'none'";

export function renderAgentWebsitePreview(input:AgentWebsiteProfile):string {
  const p=agentWebsiteProfileSchema.parse(input);
  const flags=enabledPresentationFeatures(p);
  const {primary,accent,surface,heroImage,heroAlt,logo,portrait}=p.branding;
  const name=esc(p.agentName),broker=esc(p.brokerageName);
  const options=["Buying","Selling","General inquiry",...Array.from(flags).map(f=>featureCards[f]?.intent).filter((x):x is string=>!!x)];
  const intentLink=(intent:string,label:string)=>'<a class="button secondary" href="#contact" data-intent="'+esc(intent)+'">'+esc(label)+' <span aria-hidden="true">→</span></a>';
  const cards=Array.from(flags).filter(f=>featureCards[f]).map(f=>{
    const c=featureCards[f]!;
    return '<article class="card" data-feature="'+f+'"><h3>'+esc(c.heading)+'</h3><p>'+esc(c.body)+'</p>'+intentLink(c.intent,"Ask about "+c.intent.toLowerCase())+'</article>';
  }).join("");
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>'+name+' | Website template preview</title><style>'+
  ':root{--primary:'+primary+';--primary-ink:'+accessibleInk(primary)+';--accent:'+accent+';--accent-ink:'+accessibleInk(accent)+';--surface:'+surface+';--surface-ink:'+accessibleInk(surface)+';color-scheme:light}'+
  '*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#242422;background:#fff;line-height:1.55;overflow-wrap:anywhere}a{color:inherit}.skip-link{position:absolute;top:8px;left:8px;z-index:10;transform:translateY(-200%);padding:10px 14px;background:#fff;color:#111}.skip-link:focus{transform:none}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 5px #000}.wrap{max-width:1152px;margin:auto;padding:0 24px}.preview{background:#202020;color:white;text-align:center;padding:8px 16px;font-size:13px}.nav{background:var(--primary);color:var(--primary-ink)}.nav .wrap{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:76px;flex-wrap:wrap;padding-top:12px;padding-bottom:12px}.brand{display:flex;align-items:center;gap:14px;text-decoration:none;font-weight:700;min-width:0}.identity{min-width:0}.brand img{width:54px;height:54px;object-fit:contain}.identity small{display:block;font-weight:400;font-size:13px}.links{display:flex;gap:18px;flex-wrap:wrap;align-items:center}.links a{text-decoration:none;font-size:14px}.hero{position:relative;isolation:isolate;color:white;background:#252828;min-height:440px;display:grid;align-items:center;overflow:hidden}.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.34));z-index:-1}.hero .wrap{width:100%;padding-top:65px;padding-bottom:65px}.hero-copy{max-width:680px}.eyebrow{font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}.hero h1{font-family:Georgia,serif;font-size:clamp(38px,6vw,72px);line-height:1.08;margin:12px 0 20px;letter-spacing:-.03em}.hero p{font-size:18px;max-width:560px;margin:0 0 28px}.actions{display:flex;gap:12px;flex-wrap:wrap}.button{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:48px;border:1px solid transparent;border-radius:6px;padding:12px 20px;text-decoration:none;font-size:15px;font-weight:700;cursor:pointer;min-width:0;text-align:center}.primary{background:var(--accent);color:var(--accent-ink)}.outline{border-color:#fff;color:white;background:rgba(0,0,0,.18)}.secondary{background:#fff;color:#242422;border-color:#d1d5d2}.section{padding:64px 0}.tint{background:var(--surface);color:var(--surface-ink)}h2{font-family:Georgia,serif;font-size:clamp(29px,4vw,42px);line-height:1.16;margin:0 0 20px}h3{font-size:21px;line-height:1.25;margin:0 0 12px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.card{background:#fff;color:#242422;border:1px solid #d8ded9;border-radius:12px;padding:26px}.card p{margin:0 0 20px}.markets{display:flex;flex-wrap:wrap;gap:9px;list-style:none;padding:0;margin:22px 0 0}.markets li{padding:8px 14px;border:1px solid currentColor;border-radius:999px;font-size:14px}.about{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:center}.about img{width:min(100%,340px);border-radius:12px;object-fit:cover}.about .identity-card{padding:28px;border-left:4px solid var(--accent)}.contact{background:var(--primary);color:var(--primary-ink)}.contact-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start}.form{padding:24px;background:#fff;color:#242422;border-radius:12px;display:grid;gap:12px}.form label{display:grid;gap:5px;font-weight:600;font-size:14px}.form input,.form textarea,.form select{font:inherit;padding:12px 10px;width:100%;min-height:46px;border:1px solid #787e79;border-radius:6px;background:#fff;color:#222}.form textarea{min-height:90px}.form p{font-size:13px;margin:0}.form button{font-family:inherit}.fine{font-size:13px}.footer{padding:24px 0;background:#161918;color:#fff}.footer .wrap{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}.footer p{margin:0}.hold{padding:14px;border:1px dashed currentColor;border-radius:6px}.section[id]{scroll-margin-top:16px}@media(max-width:640px){.wrap{padding:0 18px}.hero{min-height:0}.hero .wrap{padding-top:44px;padding-bottom:44px}.hero h1{font-size:42px}.hero p{font-size:16px}.actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.button{padding:12px 14px}.section{padding:42px 0}.grid,.about,.contact-grid{grid-template-columns:1fr}.nav .wrap{gap:10px}.links{gap:12px}.card{padding:20px}.form{padding:18px}.hero:after{background:rgba(0,0,0,.63)}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}</style></head><body>'+
  '<div class="preview">Template preview · Fictional profile · No live communication or listing data</div>'+
  '<a class="skip-link" href="#top">Skip to main content</a>'+
  '<header class="nav"><div class="wrap"><a class="brand" href="#top">'+(logo?'<img src="'+esc(logo)+'" alt="">':"")+'<span class="identity">'+name+'<small>'+broker+'</small></span></a><nav class="links" aria-label="Main navigation"><a href="#services">Buy &amp; sell</a><a href="#about">About</a><a href="#contact">Contact</a></nav></div></header>'+
  '<main id="top" tabindex="-1" data-site-profile="'+esc(p.siteId)+'" data-template-tier="'+p.tier+'"><section class="hero"><img src="'+esc(heroImage)+'" alt="'+esc(heroAlt)+'" fetchpriority="high"><div class="wrap"><div class="hero-copy"><div class="eyebrow">'+esc(p.markets.slice(0,3).join(" · "))+'</div><h1>'+esc(p.headline)+'</h1><p>'+esc(p.intro)+'</p><div class="actions"><a class="button primary" href="#contact" data-intent="Buying">I’m buying <span aria-hidden="true">→</span></a><a class="button outline" href="#contact" data-intent="Selling">I’m selling <span aria-hidden="true">→</span></a></div></div></div></section>'+
  '<section id="services" class="section"><div class="wrap"><h2>How can I help?</h2><div class="grid"><article class="card" data-feature="buying"><h3>Buy a home</h3><p>Build a focused search around your needs, budget and timeline.</p>'+intentLink("Buying","Plan your purchase")+'</article><article class="card" data-feature="selling"><h3>Sell your home</h3><p>Talk through preparation, marketing and the next step for your home.</p>'+intentLink("Selling","Discuss your sale")+'</article></div></div></section>'+
  '<section class="section tint" id="markets"><div class="wrap"><h2>Areas I serve</h2><ul class="markets">'+p.markets.map(m=>'<li>'+esc(m)+'</li>').join("")+'</ul>'+(flags.has("marketGuides")?'<div class="card" data-feature="marketGuides" style="margin-top:24px"><h3>Compare local markets</h3><p>Market-specific guide sections can be published after content and data sources are approved.</p>'+intentLink("Buying","Request local guidance")+'</div>':"")+(flags.has("idxSearch")?'<div class="hold" data-feature="idxSearch" style="margin-top:20px"><strong>Listing search</strong> · IDX connection pending authorization. No listing data displayed.</div>':"")+'</div></section>'+
  (cards?'<section class="section"><div class="wrap"><h2>More ways I can help</h2><div class="grid">'+cards+'</div></div></section>':"")+
  '<section class="section" id="about"><div class="wrap about"><div><h2>Meet '+name+'</h2><p>'+esc(p.biography)+'</p></div><div class="identity-card">'+(portrait?'<img src="'+esc(portrait)+'" alt="'+name+'">':"")+'<h3>'+name+'</h3><p>'+broker+'</p><p class="fine">'+esc(p.licenseLabel)+'</p></div></div></section>'+
  '<section class="section contact" id="contact"><div class="wrap contact-grid"><div><h2>Let’s talk about your next move.</h2><p>Choose what you need help with. This preview demonstrates the inquiry flow using fictional information only. Do not enter real personal or client information.</p></div><div class="form" id="preview-inquiry" role="group" aria-label="Fictional inquiry preview"><label>Your name<input id="preview-name" autocomplete="off" maxlength="120" required disabled></label><label>Email<input id="preview-email" type="email" autocomplete="off" maxlength="254" required disabled></label><label>How can I help?<select id="preview-intent" disabled>'+options.map(i=>'<option>'+esc(i)+'</option>').join("")+'</select></label><label>Message (optional)<textarea id="preview-message" autocomplete="off" maxlength="1000" disabled></textarea></label><button class="button primary" id="preview-test" type="button" disabled>Test inquiry</button><p>Demo only — use fictional details. No lead is sent, stored or routed.</p><p id="preview-result" role="status">Preview unavailable until the local script is ready. No submission is possible.</p></div></div></section></main>'+
  '<footer class="footer"><div class="wrap"><p>'+broker+' · '+name+'<br><span class="fine">'+esc(p.licenseLabel)+'</span></p><p class="fine">Equal Housing Opportunity · Template preview</p></div></footer><script>'+previewScript+'</script></body></html>';
}
