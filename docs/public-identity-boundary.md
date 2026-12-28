# Public website identity boundary

The public brokerage website has no active application dashboard route or consumer login using the retired Manus identity system. Buying Buddy IDX is a distinct integration, not changed in this patch. Lead capture is public and retains the approved CRM/email delivery contract.

The recovery candidate retires /api/oauth/callback (410), ignores all old application session cookies at request-context creation, retains anonymous auth.me and cookie-clearing logout compatibility, and denies protected/admin procedures. The unused dashboard template has no login redirect. Old cached template user information is removed locally when browser storage is available.

Legacy SDK, database schema and unused template source are retained for rollback/history, but are not used by the public runtime. No identity data was deleted, no authentication permissions broadened, and no new identity provider or agent portal is activated. A later private agent portal requires a deliberately approved independent identity, role isolation, and release tests. Render environment variables and production services were not changed.

All tests use synthetic inputs and isolated localhost endpoints. No live lead, CRM, IDX, or identity-provider requests were made in tests.
