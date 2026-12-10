# BH World Engine V26 — Reality Forge

## Changes
- Surface-area-weighted triangle particle sampling, normalized to fit the transition viewport; deterministic sampling and convergence. Supported targets: indexed planetary sphere meshes, the illustrative Saturn annulus, extruded mapped or practice building footprints, and selected record meshes in the 15 Civilization scene types. City terrain offsets and exact scene camera alignment are not included in the transition geometry. Unsupported scenes retain illustrative formation shapes. Entrance and object transitions are artistic effects, not scientific observations or network progress indicators.
- Higher particle budget for the default full-screen entrance (1,800 desktop / 600 mobile), star glints, 180 ms formation hold, 650 particles for supported selected-object overlays. Reduced-motion and skip controls retained. Canvas perspective rendering, not a new GPU particle shader.
- Bounded same-origin HTTPS redirects, retry of DNS/network failures, wall-clock timeout through response decoding, shared in-flight requests for core science adapters, diagnostic categorization of shared DNS and proxy support. TLS verification remains enabled. No untrusted proxy or alternative DNS service is installed.
- Single-owner login and prior Supabase migrations retained. No password, API key or .env bundled. Configure locally using npm run setup:owner if needed. Existing private .env should be preserved.

## Verification
217 automated tests passed, including nine new tests; syntax build passed. See reports/node-tests-v26.txt and reports/build-v26.txt. Actual provider check returned zero successful validated responses: seven DNS resolution failures and one timeout. See reports/providers-v26.txt. The tool process was stopped after producing the report. Live retrieval is NOT certified. No hardware GPU or new full browser visual regression was run for V26. No deployment, remote database or repository changes were made.

## Resolve host connectivity on Windows
1. Start PowerShell on your actual host and run `Resolve-DnsName api.worldbank.org` and `Test-NetConnection api.worldbank.org -Port 443`. If DNS fails, check network connectivity and the configured DNS with the network administrator. Do not disable TLS or firewalls.
2. Run `curl.exe --max-time 20 "https://api.worldbank.org/v2/country/RWA/indicator/SP.POP.TOTL?format=json&mrnev=1"`. A successful response here does not prove Node's transport works.
3. Run `npm run verify:providers`. In a network that requires an authorized HTTP proxy, Node 22.21+ supports opting into native environment proxy configuration with NODE_USE_ENV_PROXY=1; use only network-admin-approved settings. Do not copy secrets into the repository or share proxy addresses. Native support reference: https://nodejs.org/api/cli.html#node_use_env_proxy1
4. Restart the application and run Source check. Each result must be a genuine validated HTTPS response. The 60-second server diagnostic cache is retained. Verify actual source ingestion separately via Genesis and `npm run verify:cloud` once the database is configured.

No guarantee of upstream uptime or perpetual free service. Do not turn failed probes into success. No new mandatory paid dependencies or migration.
