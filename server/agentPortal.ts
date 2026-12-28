/**
 * Standalone agent sign-in gateway. No authentication, session handling, CRM API,
 * private data, external assets, cookies, or provider SDK. The CRM remains the
 * authorization boundary. Only a broker-reviewed exact sign-in URL is eligible.
 */
export type PortalReview = {
  exactSignInUrl: string;
  approvedSignInUrl: string;
  accountAndRoleReviewed: boolean;
};
export type PortalReadiness = { status: "held" } | { status: "ready_for_manual_activation"; signInUrl: string };

export function prepareAgentPortal(review: PortalReview): PortalReadiness {
  if (review.accountAndRoleReviewed !== true ||
      typeof review.exactSignInUrl !== "string" ||
      review.exactSignInUrl !== review.approvedSignInUrl ||
      review.exactSignInUrl.length > 512 ||
      /[\s\\%?#]/.test(review.exactSignInUrl)) return {status:"held"};
  try {
    const url = new URL(review.exactSignInUrl);
    // Exact, canonical HTTPS URL; no credentials, IP literal, custom port,
    // query (including return URLs), fragment or ambiguous encoding.
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
        url.search || url.hash || url.href !== review.exactSignInUrl ||
        !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(url.hostname) ||
        url.hostname.split(".").some(part=>part.startsWith("xn--")) ||
        ["myrockhomes.com","www.myrockhomes.com","portal.myrockhomes.com"].includes(url.hostname))
      return {status:"held"};
    return {status:"ready_for_manual_activation",signInUrl:url.href};
  } catch { return {status:"held"}; }
}

// No remote assets, dynamic scripts, form submission, framing, or network fetch.
export const AGENT_PORTAL_CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'none'; connect-src 'none'; form-action 'none'; frame-src 'none'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'";
const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));

export function renderAgentPortal(review?: PortalReview): string {
  const prepared=review ? prepareAgentPortal(review) : {status:"held" as const};
  const ready=prepared.status==="ready_for_manual_activation";
  // Only trusted, server-side, explicitly reviewed config may be passed.
  // No request/query/redirect inputs. No route currently enables this mode.
  const action=ready
    ? '<a class="action" href="'+escapeHtml(prepared.signInUrl)+'" rel="noopener noreferrer" referrerpolicy="no-referrer">Sign in to your CRM <span aria-hidden="true">→</span></a>'
    : '<p class="held" role="status">CRM sign-in is not connected yet.</p>';
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><title>Agent Portal | My Rock Realty</title><style>'+
  ':root{font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#292524;background:#f4f1eb;line-height:1.55;color-scheme:light}*{box-sizing:border-box}body{margin:0;min-height:100vh}header{background:#292524;color:#fff;padding:20px max(24px,calc((100% - 960px)/2));letter-spacing:.04em;font-weight:700}main{max-width:960px;margin:0 auto;padding:clamp(28px,8vw,80px) 24px}h1{font-size:clamp(32px,5vw,50px);line-height:1.1;margin:0 0 14px;letter-spacing:-.04em}h2{font-size:19px;margin:0 0 6px}p{margin:0 0 18px}a:focus-visible{outline:3px solid #287499;outline-offset:4px}.intro{max-width:620px;font-size:18px;color:#57534e}.workspace{padding:28px;border:1px solid #d6cfc3;background:#fff;border-radius:12px;box-shadow:0 8px 28px #2925240d;margin-top:26px}.action{min-height:48px;display:inline-flex;align-items:center;gap:16px;padding:12px 20px;color:#292524;background:#c9a96e;border-radius:7px;font-weight:750;text-decoration:none}.held{padding:12px 16px;background:#f7f4ee;border-left:4px solid #967b4d;font-weight:600;color:#48413a}.caption{font-size:14px;color:#57534e;margin-top:12px}.modules{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:20px}.module{background:transparent;border-top:1px solid #d6cfc3;padding:16px 0}.module p{color:#57534e;font-size:15px}footer{max-width:960px;margin:0 auto;padding:0 24px 28px;font-size:13px;color:#57534e}@media (max-width:640px){main{padding:32px 18px}.workspace{padding:20px}.modules{grid-template-columns:1fr;gap:0}.action{width:100%;justify-content:center}}</style></head><body><header>MY ROCK REALTY</header><main data-agent-portal="gateway"><h1>Agent workspace</h1><p class="intro">Your starting point for brokerage tools, client follow-up and professional development.</p><section class="workspace" aria-labelledby="signin"><h2 id="signin">Brokerage CRM</h2><p>Use your assigned brokerage account. Access to records and tools is controlled inside the CRM.</p>'+action+'<p class="caption">Never enter a password on this page. Authentication takes place on the approved CRM sign-in site.</p></section><section class="modules" aria-label="Workspace areas"><article class="module"><h2>Contacts &amp; pipeline</h2><p>Work assigned opportunities and manage your follow-up.</p></article><article class="module"><h2>Training &amp; coaching</h2><p>Access brokerage-approved learning materials in your workspace.</p></article><article class="module"><h2>Listings &amp; resources</h2><p>Find authorized listing tools and operational resources.</p></article></section></main><footer>My Rock Realty, LLC'+(ready?"":" · Configuration preview only")+'</footer></body></html>';
}
