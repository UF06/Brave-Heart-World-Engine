# V18 — Reality OS

## Scope and inspection
Based on the actual V17 Omniverse ZIP, not an assumed repository revision. The staging branch could not be retrieved from GitHub (404). No remote repository or cloud database was changed. V17 has a native Node HTTP server, no npm dependencies, Canvas/WebGL/SVG renderers, 16 existing destinations, a five-migration Supabase archive, and no account UI. The 3D engines and existing database schema remain unchanged. New workspaces are distinct full-screen hash routes (#news, #media, #security, #widgets, #edit); existing Global Pulse remains intact.

## Changed files
- server.mjs: Reality OS routes, scheduler wiring, version.
- public/index.html: add stylesheet/module; update branding.
- package.json: version 18 and syntax validation.
- .env.example: optional configuration, credentials remain server-only.
- supabase/config.toml: additional Edge Function entry.
- README.md: setup and links.

## New files
- public/reality-os.js, public/reality-os.css: news, media, security and workspace/editor UI. Theme variables also affect supported V17 controls, not every legacy hard-coded drawing or style.
- lib/reality.mjs: bounded archive, search, auth, settings, schedules; local JSON fallback.
- lib/reality-security.mjs: passive defensive checks, own configured domain TLS/DNS, URL assessment, optional reputation lookup. Never fetch suspicious user-supplied URLs, upload files, or probe arbitrary domains.
- supabase/functions/_shared/reality.mjs: shared fixed-origin data connectors.
- supabase/functions/collect-reality/index.ts: secret-protected daily collector.
- supabase/migrations/20261210090000_reality_os.sql: five restricted tables and service-only RPCs, RLS, per-owner settings/history, bounded archives.
- supabase/enable-reality-cron.review.sql: review-only schedule.
- tests/reality.test.mjs and scripts/reality-browser-check.py: unit/fixture and isolated browser tests.

## Actual scope
| Feature | Status |
| --- | --- |
| Dedicated news list, categories, archive + live query, original source URL, collection/publish/index times | Implemented; live feeds unverified |
| Summary | Short supplied RSS excerpt or provider metadata only; headline-only sources explicitly show unavailable. No full article scraping or AI summary. |
| News sources | GDELT, NASA CNEOS RSS, Hacker News; optional Google News RSS only for permitted personal preview. BBC/Reuters/NPR/TechCrunch not integrated without clear reuse permissions. |
| News archive | Up to 1500 records; live GDELT search last 3 months. Not an unlimited historical archive or exhaustive global coverage. |
| Separate entertainment page | TVmaze, Wikidata, optional TMDB; search and details; no video streaming. |
| Chinese drama | China schedule, Chinese origin/language filters, heuristic genre labels. Not complete Chinese release calendar or announcements. |
| Movies | Wikidata CC0 film search/recent release query; optional TMDB discovery. Studio and Netflix discovery require optional TMDB. Studio search by name cannot guarantee studio match; no IMDb ratings or IMDb rankings. |
| Rich details | TVmaze/TMDB where provided; Wikidata limited structured facts. TVmaze crew/trailer/watch data not supplied by adapter. TMDB watch availability and trailer links only, not free streaming. |
| Platform diagnostics | Same-origin response headers; HTTPS/browser posture; configured own public domain DNS A and TLS certificate validity. No arbitrary host scanner, redirect exploitation, network inventory, malware execution or device/session enumeration. |
| Link/hash reputation | URL structure assessment; optional consent-based Google Safe Browsing v4 and VirusTotal hash lookup. No uploads; no malware downloads. URLhaus/MalwareBazaar not wired; community API needs an Auth-Key and applicable terms. |
| Remediation | Safe header baseline, copy guidance, trusted defensive tool references. No automatic firewall changes. |
| Storage | Local bounded server archive; Supabase tables for news/media/state/settings/history. Personal settings/history cloud sync only after Supabase Auth sign-in. |
| 24-hour updates | Running Node scheduler or configured Supabase Cron/Edge Function. Manual collection throttled and cached. Not active when offline/unhosted. |
| Refresh | Header triggers archive refresh; module Refresh reloads current query. Does not guarantee fresh provider responses; explicit attempt/success status. |
| Visual editor | Color, supported font/style/glow, dashboard heading, nav order/visibility, up to 20 widgets, drag/drop or buttons, size/hide and reset/save. Not an arbitrary code editor or unrestricted whole-app layout engine. |

## Local setup (no paid API required)
Node >=22.13. Extract and run `npm test`, `npm run build`, `npm start`. Visit http://localhost:5173. Select News / Movies & drama / Security / Workspace / Customize. With no Supabase, the archive is in runtime/reality.json (gitignored), and visual settings in browser storage. The Node scheduler starts by default without Supabase unless BH_REALITY_NODE_COLLECT=0. When using cloud Cron, set BH_REALITY_NODE_COLLECT=0 to avoid duplicate scheduler attempts. Collection is bounded and failure preserves prior records.

## Optional provider accounts and terms
Do not add a card, upgrade, or activate billing. Stop if any signup requires payment or age eligibility is not satisfied. Check terms before enabling; an eligible adult/authorized account owner should handle account registration when required. Free access can change and is subject to usage limits. No claim of perpetual $0 public hosting or unlimited data. Supabase free quotas also apply. No OpenAI or paid AI dependency.
- TMDB: https://www.themoviedb.org/settings/api ; official FAQ https://developer.themoviedb.org/docs/faq . Non-commercial only, after accepting terms and obtaining free API Read Access Token. Add `BH_PERSONAL_PREVIEW=1` and `TMDB_READ_TOKEN=...` in private .env; never commit. TMDB logo and attribution requirements must be satisfied before enabling public display; this product is not endorsed by TMDB. The UI credits TMDB by name and links to the title, but official logo asset is not bundled. No IMDb ratings imported.
- TVmaze: https://www.tvmaze.com/api ; no API key, CC BY-SA. Attribution and ShareAlike obligations apply to reused data. Separate metadata from application code; respect rate limits.
- Wikidata: https://www.wikidata.org/wiki/Wikidata:Data_access ; structured data CC0. Bounded queries, no guarantee of full cast, dates or ratings.
- Google Safe Browsing: https://developers.google.com/safe-browsing/reference/Appropriate.Usage ; non-commercial only. If eligible and free access can be enabled without a billing arrangement, enable via the Google developer console and place `GOOGLE_SAFE_BROWSING_KEY` server-side; `BH_PERSONAL_PREVIEW=1`. Explicit consent needed before sending a URL. No-match is not proof of safety; review provider warning/attribution requirements before public use.
- VirusTotal: https://docs.virustotal.com/reference/public-vs-premium-api ; non-commercial public API only, limited to 4/min and 500/day. Optional `VIRUSTOTAL_API_KEY` (private), `BH_PERSONAL_PREVIEW=1`; lookup of SHA-256 only. No file upload.
- Google News RSS is unofficial, optional `BH_GOOGLE_RSS=1` plus personal preview after checking terms. No availability or unrestricted reuse promise. RSS feeds have varying terms/limits.
- URLhaus/MalwareBazaar require Auth-Key and fair-use eligibility; not enabled or implemented. No malicious-sample functionality.

## Supabase staging setup
1. Use the dedicated Brave Heart World Engine project, not another product's database. Apply prior five migrations if not applied; then review/apply `20261210090000_reality_os.sql` in staging. Verify table and function grants and owner isolation with two test accounts. No migration was executed here.
2. Set private `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_ANON_KEY` in backend `.env`. Use a test account created in Supabase Auth; email/password sign-in via backend over HTTPS or local preview. Access token held in memory, not persisted by client. Re-login after expiry or page reload; settings are loaded by verified user ID. No public sign-up or password recovery UI.
3. Deploy `collect-reality` (JWT verification disabled because the endpoint requires a configured secret). Reuse secure `BH_CRON_SECRET` and Vault values described in existing Genesis schedule. Review and execute `supabase/enable-reality-cron.review.sql` once. Check runs, provider statuses, and table growth. Set BH_REALITY_NODE_COLLECT=0 for cloud-managed schedule. Edge optional tokens must be configured separately; default collection keyless.
4. Host existing Node service with HTTPS. Free plan capacity is not guaranteed. If using trusted reverse proxy, restrict direct Node access; set BH_AUTH_HTTPS_PROXY=1 only where forwarded protocol is guaranteed by proxy. Configure `BH_OWN_DOMAIN` only with a public hostname you own, optional TLS/DNS audit. Do not put service role keys in GitHub or browser code.

## Verification and limitations
147 automated tests passed (135 inherited plus 12 new). Syntax build passed. Isolated Chromium checks passed for separated news/media, local session diagnostic, editor add/save, workspace widget persistence, refresh failure, return to existing 16-world portal, mobile overflow and no reported JS exceptions. Browser storage shim used only if about:blank storage was inaccessible. Network tests used synthetic isolated fixtures; no synthetic records are bundled in production data. Direct TVmaze network request failed DNS resolution, so live data, authentication, migration execution, cron operation, GPU performance and public deployment remain unverified. The new sections are readable futuristic research workspaces, not independent 3D scenes. Full security/penetration and accessibility audits not completed.
