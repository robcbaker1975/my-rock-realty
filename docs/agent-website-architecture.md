# Agent website engine — isolated template foundation

This phase intentionally does not publish an agent site. The existing brokerage website and URL structure remain authoritative.

## Architecture
- One shared template and versioned profile schema. Brokerage and site identities are separate. Branding, logo, local media, copy, biography, markets and license disclosure are explicit profile values. Media uploads require a later secure asset pipeline and rights verification.
- Starter: buyer/seller and contact, bio and service areas; Growth: local guide modules, buyer education and relocation; Signature: adds seller strategy, valuation inquiry and referral. IDX is a separately requested option. These are provisional product packaging choices, not pricing or binding offers.
- A-la-carte feature requests compose with tiers. Presentation entitlement is separate from permissions to access records, provider credentials, bill, communicate, index or connect domains. The fixture includes no operational identifiers or private customer data.
- Two synthetic profiles exercise the same renderer with different branding and options. Preview namespace is off by default, exact-match allowlisted, loopback-only, noindex/no-store; all writes rejected and no external scripts/requests. No real lead storage or transfer.

## Production gates (not implemented)
1. Establish authenticated brokerage/site admin, server-side authorization, immutable site-to-brokerage relationship, versioned published profiles, tenant-specific storage and asset rights.
2. Validate a hostname mapping from verified DNS ownership to site identity; never use arbitrary Host/X-Forwarded-Host, query strings or user-supplied IDs as authorization. Preferred brokerage agent subdomains, optional verified custom domains later. Preserve brokerage domain and SEO scope. Provision TLS and approved IDX domains separately.
3. Assign lead attribution and routing server side from the published site identity and approved Nexus contract; test tenant isolation, reassignment, deduplication, consent and revocation. No automatic follow-up by feature selection.
4. Require source/data entitlement, MLS/IDX authorization, agent/broker/license/disclosure review, accessible assets, approved consent copy, canonical/SEO review, and isolated acceptance before production publish.
5. Configure commercial entitlements and billing separately; maintain export/transfer packages of agent-owned content, media rights, profile settings and agreed data, excluding shared infrastructure/credentials, prohibited MLS data and other tenants' records. Domain remains under owner control unless separately agreed.
6. Validate backup/rollback and revoke access on agent departure. No blanket authority to move DNS, create a provider integration, send messages or add charges.

The preview can be exercised in the isolated runtime with AGENT_WEBSITE_PREVIEW=1 at /__agent-preview/myrock-agent and /__agent-preview/alternate-brand. Do not enable on public Render.