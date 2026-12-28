# Agent recruiting and onboarding — proposed internal handoff
This is a **review-only** contract for coordination with Nexus, not a deployed CRM workflow, affiliation agreement, identity check, or authorization to provision. No credentials, personal applicant data, provider IDs or commercial terms belong in this repository.
 
## Intake
Use the existing website inquiry receipt (website-inquiry.v1), retaining source, form type, contact information, opt-in evidence and submitted details. Agent Lead Generation = recruiting; Agent Website Inquiry = agent_website (website-only, not an affiliation application). Coaching Intake remains coaching. The new agent_website category requires explicit mapping review before any Nexus integration. All categories remain manual review, never an outreach authorization.
 
## Suggested internal stage mapping (Nexus must reconcile existing pipeline; do not create duplicates)
1. Inquiry received / manual review — deduplicate by contact identity and preserve separate intent; do not overwrite customer records or permission.
2. Broker conversation — confirm goals, fit, experience, source and contact preference. Website-only leads stay in separate service review, not affiliation.
3. Due diligence — separately verify Colorado license, affiliation eligibility, applicable accesses and agreements. Self-reported form answers are not verification.
4. Agreement review — approved business terms, supervisory responsibilities and documented authorization; no automated enrollment.
5. Approved internal onboarding — assign a responsible broker and create a checklist only after approval: identity and license, applicable MLS and brokerage permissions, account least privilege, CRM user isolation, coaching plan, branding assets with usage rights, review service markets, approved terms and data access.
6. Website preparation — confirm agent and brokerage identity, approved tier/add-ons, authorized branding and domain assignment. Validate profile using shared/agentWebsite.ts; use a synthetic isolated preview for feature testing. Never repurpose another broker's branding, contact data, IDX rights or lead ownership.
7. Prelaunch acceptance — broker verifies branding, license disclosures, mobile layout, CRM destination, source and consent, deduplication, isolation, rollback and domain configuration. Separate explicit authorization for publishing, CRM credential setup, paid integrations, IDX or real messaging.
8. Active support — coaching and review cadence; audit metrics, lead disposition and access periodically. On departure revoke access and reassign/retain records per approved agreements; website/domain transfer is handled according to written terms, not automatic.
 
## Release gates
No stage changes, duplicate pipeline creation, live imports, permission changes, outreach, site provisioning or deployment follow merely from submitting a website inquiry. CRM field mapping, exact lifecycle and native execution remain pending Nexus acceptance. Real license evidence and confidential onboarding documents belong in approved restricted systems, never a public website form or repository.

## Isolated profile review preparation
The pure prepareAgentSiteReview helper now checks approved brokerage identity/name, documented identity/license-review assertion, exact tier and allowed add-ons, approved local branding asset paths, duplicate site IDs/slugs across the supplied registry and reserved slugs. It does not verify a license, authenticate evidence, reserve a slug, write to a registry, or provision a website. Use only trusted internal context, never browser-supplied approvals; the fixtures are synthetic. A future restricted provisioning service must enforce atomic uniqueness, tenancy isolation, authenticated approvals, domain verification, branding/IDX rights and rollback. No public provisioning endpoint is introduced.

## Internal domain review
The proposed initial internal model is agent-slug.myrockhomes.com (e.g. a separately approved broker-controlled subdomain, not myrockhomes.agentname.com). The pure review helper requires previously reviewed profile, exact brokerage-root ownership assertion, valid DNS label, a non-reserved slug, and no canonical collision against the supplied registry. No DNS, certificates, custom domains, indexation, CRM routing, IDX cloned entitlements, or account/website publication is created. External custom domains and commercialized site provisioning remain separate after proof, with authenticated verified ownership, atomic uniqueness, per-tenant isolation and contractual transfer rules.
