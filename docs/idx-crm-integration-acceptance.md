# IDX–CRM integration acceptance plan (review-only)

Status: design prepared; no live integration, provider credentials, automation, or new fees authorized.
Keep the current production site and IDX configuration intact while evaluating the native direct HighLevel integration. Provider UI labels the direct integration beta and warns that webhook events can incur execution charges. Confirm account-specific costs before activation.

## Initial routing scope

| Provider event | Proposed handling | Release gate |
| --- | --- | --- |
| New lead | Create or reconcile CRM contact; record IDX source | Verified identity, source event ID, account scope and no double capture |
| Requests showing / more info / contact | Record inquiry and assign a manual review task | Exact property and contact match; no automatic message |
| Property CTA submission | Record explicit requested service only | Verify meaning and avoid duplicate intake from other site forms |
| Email opt-out | Suppress email for matching contact | Durable suppression; never infer opt-in for other channels |
| Login, repeat views, saved listings/searches, newsletters, task/assignment events | Defer | Cost, privacy, utility, and deduplication review |

Keep the existing website forms independent of IDX events. Canonical contact mapping must be approved by the CRM implementer, not inferred from the website or overwritten by webhooks. Do not infer owner identity, representation status, DNC clearance or permission from browsing behavior. Do not enable CRM-to-IDX imports or automated alerts until subscription/consent and loop prevention have been tested.

## Required acceptance in a synthetic-only destination

1. Confirm official payload examples, schema, event identifiers, delivery authentication, destination isolation, expected response codes and retry policy. No secrets in the repository.
2. Prove a synthetic new lead reaches exactly one intended contact record; a duplicate event changes nothing. A second distinct inquiry updates the contact without losing its provenance.
3. Prove malformed payload, unknown event, missing identity, wrong tenant, invalid authentication and conflicting identity fail closed.
4. Prove simultaneous duplicate submissions, delayed events, a timeout after possible acceptance, rate limiting and retries cannot produce duplicate contacts, tasks or messages.
5. Prove opt-out suppression persists through later events and replays; unknown preferences do not become permission.
6. Prove browsing and repeat-view events never activate a campaign; disabled events create no downstream side effects.
7. Prove the site's independent form plus IDX submission for the same synthetic person does not create duplicate records or unrelated campaign enrollment.
8. Prove the emergency stop, audit record, reconciliation without uncertain-write replay, cost cap, and rollback. Verify integration is still disabled after test completion.

A direct provider integration is preferable to another automation vendor if it meets these gates and permits a bounded test. If it does not support authentication, durable deduplication, isolation or reliable acknowledgement, design a narrowly scoped server-side gateway instead. Do not add another vendor by default.

Native workflow acceptance and permission isolation are external dependencies. No production approval is implied by this document.
