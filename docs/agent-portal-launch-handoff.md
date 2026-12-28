# Agent portal — review-only launch handoff

## Approved domain structure
The brokerage owner approved myrockhomes.com for the public brokerage site, agent-slug.myrockhomes.com for separately provisioned agent sites, and portal.myrockhomes.com for the agent workspace. This is approval of names and architecture only, not DNS, certificates, paid services, authentication settings or publishing. The portal is intentionally not implemented by extending the retired Manus authentication or creating a second CRM.

## Candidate gateway
The candidate includes a lightweight, standalone, accessible gateway preview. It is local-only, default disabled, denies proxied and non-local requests, denies non-GET/HEAD methods, redirects and noncanonical paths, uses a restrictive CSP and no-cache/noindex headers, and contains no scripts, network calls, credential fields, cookies, private data, embeds or real sign-in destination. The preview is never in public navigation/sitemap. There is no production portal host routing or DNS configuration.

A pure readiness helper permits only a fully reviewed, exact canonical HTTPS sign-in URL supplied by trusted server-side configuration, with no query/hash, credentials, redirects, ports, IP literal or same-portal loop. A verified distinct custom CRM hostname can be considered. No user-selected destinations, tokens or SSO parameters are accepted. The real gateway is not wired into the runtime. The CRM remains the actual authentication, authorization, tenant isolation and account-recovery boundary; the gateway is not proof of permissions or SSO. Training/resources are descriptive categories, not active integrations.

## Phase 8 acceptance and release
1. Nexus confirms actual authenticated CRM URL and exact account/location, per-agent role isolation and broker-only recruiting/financial permissions, MFA where supported, sign-out and deprovisioning. Validate wrong-account and inactive-agent denial, with synthetic users only; verify training access permissions in the CRM. No real agent credentials shared in source or tickets.
2. Owner confirms the provider destination and branding, then approve dedicated hosting/custom domain configuration, TLS and domain verification. Prefer the existing authorized service or native provider branded domain if verified suitable; no additional paid resources without specific cost approval. DNS changes are separate. If the same service is used, explicitly isolate portal host routing, canonical redirects, cookie scope, robots behavior and provider scripts from public site. Test trusted proxy handling and host-header spoofing.
3. Test real customer-intake isolation: public buyer/seller/rental forms cannot reach agent-only tools. No CRM read or write through the gateway; the existing website adapter remains create-only, suppression-first, review-gated. No drips, phone calls, SMS or email activated by visiting the portal.
4. Perform controlled synthetic mobile/desktop login/role/redirect/logout acceptance, and verify no secrets, prospect data, provider SDKs or public account information. Confirm SSL and domain ownership, then approve publication. Rollback: remove gateway access/public link and revert its host routing; do not disable or alter existing CRM accounts or brokerage website. Reconcile any independently authorized CRM test receipts.
5. Keep commercial multi-tenant provisioning, centralized SSO, embedded training dashboard and broader marketing-automation enhancements out of this release. No state or production authorization is implied.

## Outstanding decisions
- Exact broker-approved GHL sign-in URL, verified account and role/routing evidence from Nexus.
- Hosting/DNS/domain and controlled Phase 8 publication approval.
- Any private training resource locations must use authorized CRM/portal access. No public links to private materials.

Cost: no new services, domains, integrations or fees were created in this preparation step. Existing database, Atlas, MLS and DNC blockers remain independently tracked.
