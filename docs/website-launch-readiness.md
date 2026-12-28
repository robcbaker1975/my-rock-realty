# Website launch readiness — isolated review
Baseline: last accepted recovery revision before this audit. Live Render remains on its previously deployed main revision. No live credentials, data or provider calls used for validation.

## Corrected in candidate
- Direct workshop LeadConnector popup and worksheet survey bypassed the review-only server intake; held them and replaced worksheet with local downloadable answers and optional separate buyer inquiry. Workshop registration continues through the shared workshop form; no booking or drip automation activated.
- Legacy Google Tag Manager / optional external analytics held pending tag inventory, purpose and consent review; Buying Buddy script retained pending IDX vendor validation. Restoring an analytics or direct provider embed requires a separate review.
- Public tRPC uses bounded JSON, cross-site browser rejection and generic malformed/oversize responses. This is not a bot/rate-limit service. Canonical insecure redirects use a fixed known destination instead of reflecting arbitrary Host. SMTP timeouts bounded.
- Existing CRM records, agent preview isolation, retired authentication, public route metadata, receipt replay guard and safe email/CRM evidence remain covered by the validation workflow.

## Open deployment blockers
1. Render's actual staging-named service is serving the custom brokerage domain, branch main, auto-deploy off; verified separately via read-only service metadata. Its current dashboard build does not run database migrations. The repository's legacy render.yaml still describes a separate staging Blueprint with db:push; do not apply it or run migrations. Use the existing service configuration and exact candidate SHA only after review, no new service.
2. Vendor-side Buying Buddy behavior, domain licensing, disclosures and mobile search/detail acceptance not established by local widget markup checks.
3. Verify the exact Nexus CRM target, dedupe and workflow isolation, SMTP recipient and actual test-delivery outcome. Production credentials must not be copied to GitHub or test logs.
4. Persistent receipt dedupe, bounded ingress admission, native synthetic backup CLI and create-only CRM checks are staged and isolated. Persistent volume/managed storage authorization, remote native QA, independent edge abuse controls, privacy/tag inventory, live monitoring/rollback and final owner sign-off remain separate gates. Phase 8 controlled release is explicitly excluded from this work. No live conversion figures claimed.
5. Legal/service terms and fees, publication of the agent site, paid or automated follow-up remain under broker approval. No claim of legal or security certification from these tests.
