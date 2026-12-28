# Buying Buddy IDX acceptance — review receipt
Live read-only check on the existing authorized-domain website: search widget and REcolorado/MLS GRID attribution rendered; a city search produced results; listing overlay and direct listing-details page rendered along with vendor disclaimer and inquiry controls. No customer account created, listing captured/exported, inquiry submitted, settings changed, API key generated, or map billing enabled. These observations do not establish underlying MLS license scope, feed completeness or native CRM automation safety.

## Finding
The map displayed "Map unavailable" in the test browser; its precise cause is unconfirmed. The current application's CSP does not explicitly permit Google Maps scripts/API domains; Buying Buddy's installation guidance also requires a properly configured Google Maps key. Verify the actual browser blocked-resource/error evidence, vendor settings, authorized domain and existing restricted key/billing/quota before changing CSP or generating a key. Do not broaden CSP or incur costs based solely on this observation. The result list and property-detail navigation worked.

## Candidate changes and acceptance
- Dedicated search section on existing canonical buyer guide; direct homepage link, existing buyer navigation retained and clear manual-help fallback.
- Foundation pages remain direct routes, noindex and excluded from sitemap, preserve plugin and exactly one required provider widget plus disclaimer. Add simple mobile navigation; no attempt to transform or persist MLS data. Footer no longer modifies the provider's disclosure shadow DOM.
- Isolated acceptance blocks external network and checks shell, widget placement, paths, mobile layout and fallback. Vendor runtime validation is separate and must be repeated after controlled deployment.
- Before release: approve IDX display and domain scope for brokerage site, verify map issue and share-link HTTPS settings, confirm approved handling of vendor-originated contact/registration/alerts and no automatic unreviewed handoff into Nexus. If agent sites are added, confirm individual domains, entitlements and permissions first; do not clone the brokerage IDX identity by default.

Provider references: https://buyingbuddy.com/idx-setup.php ; https://buyingbuddy.com/idx-widget/property-details.php ; https://www.youtube.com/watch?v=qoAy_Fm6hJk ; https://developers.google.com/maps/documentation/javascript/troubleshooting
