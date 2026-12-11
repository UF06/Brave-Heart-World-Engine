# V26 — Reality Forge: start here

**The application is locked by default.** Run the interactive owner setup before attempting to log in.

```sh
npm run setup:owner
npm test
npm run build
npm start
```

Press Enter at the username prompt to use Unknown Feather. Choose a new private password, then confirm it. Open http://localhost:5173 and sign in. Credentials are stored in the ignored `.env` file as `BH_OWNER_USERNAME` and `BH_OWNER_PASSWORD_HASH`; change them by rerunning `npm run setup:owner` and restarting. No plaintext password is supplied in the project. Do not publish .env. For production use the Node server behind a trusted HTTPS proxy, set `BH_OWNER_SECURE_COOKIE=1`, and do not publish `public/` as a static site. Use the Lock control to log out.

**Live data:** use Source check inside the app or `npm run verify:providers`, then `npm run verify:cloud`. Read [RELEASE_V26.md](RELEASE_V26.md) for the mesh assembly, connectivity fixes and verification limitations. Live DNS requests failed in the build environment; live retrieval is not certified. All inherited setup information below still applies, but public static deployment and unauthenticated browser harness instructions from earlier releases are superseded by the owner gate.

---

# BH World Engine V24 — Reality Beyond

Start with [V24 release notes](RELEASE_V24.md). Run `npm test`, `npm run build`, `npm start`, and open http://localhost:5173. Choose **Reality Beyond** for historical globe playback, regional imagery, local forecast playback and release diagnostics. In Cosmos, select Moon to request NASA imagery. Live source retrieval, hardware GPU verification and online deployment remain pending. Older release instructions below are historical.

---

# BH World Engine V23 - Absolute Reality

See [RELEASE_V23.md](RELEASE_V23.md) for V23 changes, measured tests, GPU limitations and deployment gates.

# BH World Engine V22 — REALITY ARCHITECT

Start with [V22 release and verification](RELEASE_V22.md). Node.js 22.13+, `npm test`, `npm run build`, `npm start`, then open http://localhost:5173. Select Knowledge or World leaders, then Immersive view. No new paid API or migration. Live database and deployment remain unverified. Earlier release instructions below are historical.

---

# BH World Engine V21 — CIVILIZATION ENGINE

Start with [V21 release and verification](RELEASE_V21.md). Node.js 22.13+, `npm start`, open http://localhost:5173. Choose Knowledge → World orbit, or World Atlas → World leaders. Run `npm test` and `npm run build`. No new migrations or paid APIs. Live providers, GPU and cloud deployment are not certified. Older release instructions below are historical.

---

# BH World Engine V17 - OMNIVERSE

**Start here:** [V17 release and verification](RELEASE_V17.md). Node.js 22.13 or newer, `npm start`, then open http://localhost:5173. Select Explore to search the local reference index. Evidence and Layers & controls open the floating inspector and advanced controls. Sound is disabled until enabled by the user. V16 country zoom and city request paths are retained. No new database migration or paid AI dependency. Live map data, GPU performance, cloud ingestion and production hosting are unverified.

---

# BH World Engine V16 — IMMERSION

**Start here:** [V16 corrective release and verification](RELEASE_V16.md). Node.js 22.13+, `npm start`, open http://localhost:5173. Choose a country to animate the close approach; use **Enter country reference location** or **City flight** for the neighborhood viewer. No new database migration or required paid APIs. Live map and database access remain deployment gates.

---

# BH World Engine V15 — HYPERREALITY

**Start here:** [V15 release notes](RELEASE_V15.md). Node.js 22.13+, `npm start`, visit http://localhost:5173. Open City flight or enter a neighborhood from Cosmos. Real map requests use OpenStreetMap; an explicitly fictional offline practice district is available. All V14 modules retained.

---

# BH World Engine V14 - INFINITE REALITY

**Start here:** [V14 release notes and verification](RELEASE_V14.md). Node.js 22.13+, `npm start`, open http://localhost:5173 and choose Cosmos. All previous worlds and cloud architecture retained.

---

# BH World Engine V13 - COSMOS

**Start here:** [V13 release notes and verification](RELEASE_V13.md). Node 22.13+, `npm start`, open http://localhost:5173 and select Cosmos. The existing V12 worlds and Supabase architecture remain available.

---

# BH World Engine V12 - TRANSCENDENCE

**Start here:** [V12 release, design audit, benchmarks and cloud verification](RELEASE_V12.md). All previous modules and five Supabase migrations retained. Run `npm start`, then open `http://localhost:5173`. Node 22.13+; no paid AI dependencies. `npm test` and `npm run build` verify the local code. `npm run verify:cloud` checks the configured database without writes. Historical release notes follow; the V12 release document takes precedence.

---

# BH World Engine V11 — CELESTIA

Development release; no online database or hosting changes. Node.js 22.13+, no npm dependencies or paid AI API. Run `npm start` and visit http://localhost:5173; use Worlds → Celestia (or the desktop Celestia shortcut). `npm test` and `npm run build` verify the local package.

## V11 changes
- Sky field: 20 selected rounded bright-star reference coordinates plus the Sun and seven planets, projected in altitude/azimuth for the selected reference location or manual coordinates. 418 IANA reference points inherited; location is never requested from a device. Date/time input is explicitly UTC; selected IANA local time is displayed, and custom coordinates use UTC. The time scrubber shifts the reference instant by up to 12 hours. Search, above-horizon filter, object selection, calculated Reality Passport, JSON export and direct access to the retained meteor calendar. The source reference was reviewed 2026-12-09; original collection time/epoch of the rounded star table is not supplied. Star coordinates are educational, fixed and coarse. No fabricated star field or measured live sky claims. Source: Western Washington University https://astro101.wwu.edu/a101_brightstars.html (20 selected factual reference entries). No proper-motion correction, Moon position, atmospheric refraction, daylight limiting magnitude or cloud model; above horizon does not mean visible. Never use for telescope pointing or navigation. No direct Sun viewing without certified solar-viewing protection.
- Planetary orbit view: NASA/JPL fitted Keplerian elements and rates (Table 1: 1800–2050), solved numerically with approximate precession for the geometric geocentric sky. Earth means Earth-Moon barycenter. UTC approximates ephemeris time; no light-time, aberration, nutation or topocentric parallax correction. Circular diagram radii are logarithmically compressed semimajor axes; angles reflect the fitted model's heliocentric longitude. Not physical-scale orbit paths. Model source: https://ssd.jpl.nasa.gov/planets/approx_pos.html. High-precision validation against JPL Horizons remains outstanding. Near-angular-neighbor hint is not a formal conjunction event prediction.
- Close approaches: fixed, server-side NASA/JPL CAD query, bounded 60-day date range and up to 100 predicted Earth close approaches within 0.05 AU; verifies response version 1.5, field names, numerical distance uncertainty and response size. TDB is preserved rather than falsely presented as UTC. Predicted proximity is not an impact prediction. Bounded temporary cache, explicit failure state and JSON provenance (collection time, original URL, raw-response SHA-256). No database persistence or new scheduled job. Documentation: https://ssd-api.jpl.nasa.gov/doc/cad.html. Live provider response is not verified in this environment. Dedicated comet calendars, satellite tracking and exact conjunction forecasts remain future work.
- Performance: stop expensive main Canvas/WebGL rendering behind an open modal or in a hidden tab; cap active main renderer at 30 fps (GPU) or 24 fps (software), retain reduced-motion behavior, and coalesce Celestia updates to animation frames. These are intentional workload limits, not measured FPS benchmarks. Responsive compact Celestia layout and adjusted world portal for 14 destinations. The new interface is a custom scientific SVG instrument, not a photorealistic or independent WebGL planetarium. Existing worlds are retained, not all redesigned.
- Existing Supabase migrations, 14 scheduled collectors, global refresh, archive provenance and astronomy calendar retained. No new migration is necessary. The close-approach endpoint is on demand only. No online SQL executed and no repository modified. Public deployment, live database/collectors, commercial provider licensing where applicable, full browser navigation and production load/security testing remain release gates.

## V11 verification
88 Node tests (78 inherited plus 10 new) and syntax checks passed. Local HTTP smoke test verifies new static assets and invalid-query handling. Browser navigation was denied by environment policy. A separate Chromium harness loaded the actual HTML/CSS and JS modules with ES module linkage adapted, bundled data and injected unavailable-source API responses: all six main world switches, eight portal dialog destinations, header refresh and no JS exceptions passed. A dedicated Celestia harness checked date/location, object search, orbit view, provider-failure display, desktop/mobile layout and no horizontal overflow. The screenshots are from the isolated Celestia harness. Not a public-site, GPU performance benchmark or live API end-to-end test. Prior limitations remain documented below.

---

# BH World Engine V10 - AETERNUM

**Development release. No online database changes or public deployment performed.**

## Start
Node.js 22.13+; no npm dependencies or paid AI keys. Run `npm start`, then open http://localhost:5173. Run `npm test` and `npm run build`. Open Astronomy in the header or Worlds portal. All V9 features and five Supabase migrations are retained.

## V10 additions
- A dedicated responsive Astronomy Observatory / Cosmic Chronicle, with meteor, lunar and eclipse filters, upcoming predicted meteor peak countdown when a precise-enough UT estimate is provided, local-time conversion and original evidence links. 74 curated calendar records: 16 selected meteor events, 5 NASA 2027 eclipses and 53 primary lunar phases from December 2026 through December 2027. These are predictions, not reported sightings; no invented precise peak times. Date-only calendar entries remain date-only. Global greatest eclipse time is not a local viewing/contact time. The bundled edition was editorially checked on 2026-12-09 and must be updated for later years. The main refresh control reloads this edition; the separate USNO button requests updated lunar calculations. No automatic meteor or eclipse calendar scraping is implemented.
- Sources: https://www.amsmeteors.org/calendar/ ; https://www.imo.net/2026/12/viewing-the-2026-geminid-meteor-shower/ ; https://www.imo.net/files/data/calendar/cal2027.pdf (table 5, nominal radiants and additional 2027 dates); https://eclipse.gsfc.nasa.gov/OH/OH2027.html ; https://aa.usno.navy.mil/calculated/moon/phases?date=2027-01-01&format=t&nump=52&submit=Get+Data ; https://aa.usno.navy.mil/data/api.html. Exact URLs and collection method are stored per entry; unknown publication dates and raw response hashes are not reconstructed for curated entries. Calendar providers may disagree on nominal peak nights; entries preserve the particular source's dates rather than combining incompatible forecasts.
- Local night-window planner: select an IANA reference location or manually specify latitude, longitude and time zone. Approximate solar altitude sampled every 15 minutes over the selected civil day, including DST and date-line changes. Astronomical darkness threshold is -18 degrees. For 14 selected 2027 meteor showers the fixed nominal peak radiant is projected above the horizon and intersected with darkness at a user-independent 20 degree altitude threshold. This is a geometric planning estimate only: not a weather forecast, moonrise prediction, meteor count, observed radiant, eclipse visibility or guaranteed viewing window. Local sky conditions and radiant drift are not modelled. Reference location coordinates do not identify the user's exact location. The hero orbit is illustrative art, not a live sky map. Never look directly at the Sun without appropriate certified protection.
- Export individual predictions as ICS or evidence JSON. Timed predictions use UTC; date-only windows use all-day calendar entries. No external calendar writes or notifications are made. No geolocation permission requested.
- On-demand USNO primary phase API: `/api/astronomy/moon?year=2027`, bounded to 1700-2100, fixed provider, timeout, response size validation, deduplication, 15-minute bounded cache and SHA-256 provenance. No paid API key. New response remains transient, not archived in Supabase. Bundled calendar is retained if lookup fails. No new cloud migration or scheduler job.

## Verification and release gates
78 Node tests passed (67 inherited plus 11 new), syntax and local HTTP checks passed. Browser navigation to local HTTP returned ERR_BLOCKED_BY_ADMINISTRATOR. The actual astronomy module was separately executed in a Chromium test harness with bundled JSON and an injected unavailable-source response; location selection, Geminid local time, local night planner, radiant estimates, filters, calendar download, failure handling and desktop/mobile rendering passed. Screenshots from that isolated harness are not screenshots of a full hosted site. Direct live USNO response, integrated browser navigation, live Supabase migrations/collection, production security and public deployment remain unverified. No online database or GitHub repository was modified. Existing V9 limitations remain. Historical README follows for implementation reference.

---

# BH World Engine V9 - OMNIS

**Development release. No online database changes or public deployment performed.**

## Run
Requires Node.js >= 22.13. `npm start`, then open http://localhost:5173. No dependencies or paid AI API required. Use `npm test` and `npm run build` to validate the package. Choose **Omnis** in the header or World Portal.

## V9 additions
- 249 country/territory directory entries and 418 IANA tzdb 2025b `zone.tab` principal timezone reference points (247 country codes). These are not an exhaustive city directory or administrative boundaries. Some entries describe islands or regions and aliases may occur. Source: https://www.iana.org/time-zones. Public-domain source; bundled file includes original file SHA-256, extraction method and unknown original collection/publication dates. Natural Earth country point coverage is narrower; locations without a point require manual coordinates.
- Regional distance and bearing plot for USGS and NASA EONET records within 100, 250, 500, 1000, 2500 or 5000 km. It is a schematic azimuthal-distance diagram, not a street map. Only the latest 100 archived rows per event source are searched; absence of results is not absence of real events. The latest EONET point is not an event onset or extent. The user chooses the reference location or types coordinates. News is not mapped using publisher country.
- National indicators for selected reference locations, with source URLs, period, collection time, and full exported JSON. These are national data, not city measurements. Source freshness view distinguishes unavailable, never collected, source error, stale and recent collection. Freshness does not imply a current measurement.
- Regional data export, existing event Reality Passport access, focus Earth action, explicit reload and shared refresh integration. Omnis is an SVG-based spatial research interface, not a photorealistic 3D city engine.
- Optional server-side archive of successful NASA satellite metadata (not image bytes) and NOAA space weather normalized responses. Set BH_LAB_ARCHIVE=1 only after applying V9 SQL to dedicated staging. Does not archive arbitrary location queries. Receipt is confirmed only after successful RPC; otherwise the response is still available as transient data. Server-only archive, no public browse route; deduplication uses request URL and original SHA-256. Limits: 50 new rows per rolling 24 hours and 1000 total; no automatic deletion. Administrator must plan retention before reaching capacity. Original payload digest retained; raw imagery not retained. V8 terrain/weather/marine responses remain transient.

## Cloud migration
Apply the five files in `supabase/migrations` in timestamp order in a dedicated staging project, never another Brave Heart project's database. V9 adds `20261209130000_omnis.sql`, `bh_genesis.lab_observations` and restricted `public.bh_archive_lab`. Review RLS, grants and transaction/capacity behavior using the actual staging PostgreSQL instance. No migrations have been executed here. Do not expose service-role credentials to the browser or GitHub. Configure `.env` privately using `.env.example`. Configure the existing reviewed Cron schedule after verifying the collector. V9 adds no new automatic upstream job; 14 remain. Optional Open-Meteo preview endpoints remain subject to their non-commercial free hosted service terms.

## Verification and limitations
67 automated Node tests passed (58 inherited and 9 new), syntax/build checks passed. Tests use isolated fixtures and local HTTP requests, not live provider or cloud database validation. Chromium local navigation returned ERR_BLOCKED_BY_ADMINISTRATOR; the rendered interface and visual/mobile behavior remain unverified. Natural Earth populated places download failed DNS resolution; use the limited bundled timezone reference directory instead. Production staging, Supabase SQL execution, live external data, full independent photorealistic worlds, public deployment and security review remain release gates. The older README below is retained as historical implementation reference; its version-specific claims are not V9 release verification.

---

# BH World Engine — V8 INFINITY

Reality, reimagined. This release preserves the six Prism worlds and replaces the running application's SQLite collection archive with a Supabase PostgreSQL backend. It includes a dedicated worldwide coverage directory, per-observation Reality Passports, a cloud collection function and a review-only cron activation script. V8 adds the Infinity planetary laboratory, dated satellite requests, NOAA planetary Kp collection and optional weather, terrain and marine model queries. It is a locally tested implementation, not an already deployed online service.

## Run the application locally

Node.js 22.13+ (no npm dependencies required).

```sh
npm start
npm test
npm run build
```

Visit http://localhost:5173. Without credentials the app runs as an offline historical preview (177 mapped geographic features, 142 historical country series, 1,704 observations). On-demand source requests require Internet and are not archived. The cloud archive explicitly reports unavailable until connected. The 249-entry ISO country/territory directory does not imply complete observations or meshes for every location.

## Cloud staging setup — never apply to BH AR Studio or another production database

1. Create a **new dedicated Supabase project** for BH World Engine. Use staging first. Keep the service key server-only. Do not commit `.env` or paste credentials into chats, public code, screenshots or client-side variables.
2. Review `supabase/migrations/20261209090000_genesis_cloud.sql`; apply in the staging SQL editor or through the Supabase CLI after linking the **correct** project. This creates the isolated `bh_genesis` schema, five tables, service-only RPCs, and eleven original source schedules. Then apply the additive `supabase/migrations/20261209100000_global_pulse.sql` migration (existing V4.5 deployments apply only this new migration). Then apply `20261209110000_singularity.sql` and `20261209120000_infinity.sql` in order (skip migrations already applied). SQL and RLS require real Postgres integration and privilege tests before public production use. Do not apply the cron script yet.
3. Copy `.env.example` to `.env` and enter the Supabase project URL and server-only secret/service role key in your local environment. Start the Node app. In Genesis Cloud, verify database status and source names (new archive begins empty). Use `BH_NODE_COLLECT=1` for local Node-managed collection; leave it `0` when using the Edge schedule. The Node service has no local SQLite fallback in this version.
4. For autonomous online collection independent of the frontend, install the Supabase CLI, log in and link the dedicated staging project. Deploy `supabase/functions/collect-world` (with its `_shared` directory). The function is configured with gateway JWT verification disabled because it uses a dedicated high-entropy `BH_CRON_SECRET` header; it fails closed if missing. Set this secret through the Supabase dashboard or CLI secret manager. Never reuse a public key for this header. Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the function environment. Test one POST from a trusted administrative environment before scheduling.
5. Enable pg_cron and pg_net in the dedicated project, create Vault secrets `bh_project_url` and `bh_cron_secret`, then review and apply `supabase/enable-cron.review.sql`. It calls the collector every minute; each tick handles up to three due jobs with a three-minute per-source lease. Watch the collection journal, Edge Function logs, database size, Cron/HTTP errors and upstream limits. Stop with `select cron.unschedule('bh-genesis-collect');`. Choose either Node scheduling or cloud scheduling; database leases prevent duplicate concurrent claims but do not make redundant schedules necessary.
6. Deploy the Node web server using the provided Dockerfile to a Node-capable host. Set HOST=0.0.0.0, PORT as required, SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY as server secrets; BH_NODE_COLLECT=0 for cloud scheduling. No SQLite persistent volume needed for the new archive. This is not a static-only Vercel deployment; a serverless adaptation would be a separate task. Database and web hosting have independent costs and quotas. Confirm plan eligibility and spending limits.

## Worldwide collection

- USGS: worldwide day feed, 1-minute target; includes event coordinates and revision time, not comprehensive detection of every earthquake.
- World Bank: eight latest nonempty indicator series, daily release checks, country/territory records with recognized ISO3 codes plus XKX; aggregates excluded from normalized archive. Providers may omit countries or years. Earlier annual time series remain on-demand. The raw provider response can include aggregates.
- NASA Exoplanet Archive: confirmed discovery-year counts, daily; counts are not individual planet dossiers.
- GBIF: worldwide indexed occurrence count and returned country facets, daily, replacing the Rwanda-only pilot. Missing country facets remain unavailable. Counts are not species richness or individual animal counts. The worldwide total includes records not assigned to a listed country. Country breakdown response shape and live coverage still need external verification; GBIF's published API guidance and usage limits apply.
- Worldwide archive filtering by country is supported for normalized World Bank and GBIF records. USGS records have coordinates, not an inferred country assignment. The ISO directory lists 249 countries/territories, not 249 independent sovereign states. The archive also supports World Bank's XKX designation (not in the ISO directory).

## Reality Passports

Every newly scheduled normalized archive record stores source URL, provider, scope, observation date or period, publication/revision date if supplied, first collected, last seen, last value changed, collection method, SHA-256 of normalized record and associated snapshot, and provider-reported evidence status. Null means unknown; annual data has no invented January 1 event time. New or changed normalized records generate a revision in the same database transaction. Raw source snapshots are limited to the most recent three distinct payloads per source, run history to 1,000 entries; passports disclose if the raw snapshot has been pruned. Normalized revisions remain stored, with the latest 50 shown. No independent fact-checking or full raw-source retention yet. Bundled legacy history has source attribution but not reconstructed collection timestamps. On-demand API responses have request time and source metadata, not full archival passports.

## Migration from V4 SQLite

V4 files remain intact; the previous SQLite adapter and tests are retained for compatibility/reference only. No production database is included in the archive. Back up your own V4 `runtime/genesis.sqlite` before switching. V4.5 starts a fresh cloud archive and recollects from providers. Existing local observations have **not** been copied to PostgreSQL; a separate verified import is needed if you have collected records. Do not assign new collection times to legacy records or destroy the old DB.

## Testing and release gates

`npm test` runs original archive/endpoint tests and new deterministic cloud adapter, global coverage, normalization, lease, failure and provenance tests. All test data is synthetic and not included as real observations. Static checks are not actual Supabase/PostgreSQL execution. Before production: apply schema to isolated staging; test anonymous/authenticated read/write denial and allowed service-only RPCs; test expired leases, duplicate/revision behavior, raw retention and actual Cron invocations; verify USGS/World Bank/NASA/GBIF responses, resource limits, authentication and abuse protection; confirm hosting health and source attribution. API routes remain public read-only via backend service; add production request limits, monitoring and cost controls. No production SQL applied, no live database or public deployment verified. Independent AI fact-checking, cross-source event clustering, verified event geolocation, photorealistic Earth and fully independent 3D worlds remain separate milestones.

Local HTTP smoke test: home and 249-entry directory returned HTTP 200; unconfigured cloud status and archive returned HTTP 503 as expected. Browser end-to-end testing was blocked by environment navigation policy.

## V5 Global Pulse and visible refresh

Open **Global Pulse** in the header to explore the seventh destination: a dedicated animated editorial interface for indexed news, report timeline, topic and text filters on the current page, publisher-origin breakdown, pagination, and Reality Passports. This is a separate dialog environment, not a new geographic 3D renderer. The GDELT DOC 2.0 source is https://www.gdeltproject.org/ (official API guide: https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/). The source checks selected worldwide topics (climate, economy, science, technology, education, biodiversity, development) every 15 minutes, requesting at most 100 matching recent reports from a rolling 24-hour window. This is a sampled, topic-limited news index, not an exhaustive global news feed. The source country is the publisher's country, NOT the event's location. GDELT's indexed/seen timestamp is NOT a verified article publication date. Unknown event time, publication time and event location stay null. No independent verification or AI summaries are claimed. Titles and original URLs are source metadata; no full article text is copied. URLs are deduplicated by SHA-256 of the HTTPS article URL without its fragment. Topic labels use a simple headline heuristic. Updates to an article's metadata create archived revisions.

**Refresh data** is visible in the main header and inside Pulse. The default button reloads the latest available stored data and active world sources; it does not bypass the providers' schedules. To permit visitors to request a new bounded collection pass, set `BH_PUBLIC_REFRESH=1` on the Node server. This is deliberately opt-in: the POST endpoint has a per-process 60-second cooldown and cross-site browser-request denial, only requests up to three due jobs, and uses existing database leases and source schedules. It never forces a not-due source, and reports actual collection outcomes. Use upstream request limits, authentication/rate-limiting at the host, and monitoring before enabling in public production. When disabled, background Supabase Cron still collects without visitors. Refresh reloads an open Pulse timeline, and the open world (where it has a data source) and open Genesis view if applicable. The button cannot guarantee a newly published observation exists. In cinematic mode, exit to return to the normal controls.

**Deploy upgrade:** apply only the new additive migration to a V4.5 database after reviewing and testing it in staging. Fresh databases require both migrations in chronological order. Redeploy the `collect-world` Edge Function with updated `_shared` files. Existing V4.5 cron can remain unchanged; verify it is active rather than creating a duplicate. Deploy the V5 Node server to a Node-capable host with existing server-only Supabase credentials. No actual cloud migration or live deployment has been performed in this package.

**V5 checks:** 35 automated tests passed; build syntax checks passed; local home HTTP 200, unconfigured news and refresh endpoints return HTTP 503, cross-site refresh POST returns HTTP 403. News ingestion and database RPC behavior were tested with synthetic fixtures, never installed as real observations. A live GDELT request failed DNS resolution in the build environment. Direct browser navigation was blocked by administrator policy; visual and live Supabase validation remain release gates.

## V6 Nexus — no paid AI dependency

Open **Nexus** in the main header. Enter a keyword question and optionally select two countries or territories. The research view compares real bundled historical series for population, life expectancy and GDP per capita (1952–2007); it also looks up archived World Bank and GBIF observations for the selected primary location. A query searches up to 300 recently indexed news reports from the Supabase archive, returns at most 24 matching headlines, and draws up to 16 nodes and 30 relationships. The edges mean shared headline terms only, not the same event, independent reporting, corroboration, causal relationships or a fact-check. Country selection applies to the country datasets, not news event geography. Search is literal Unicode token matching, not an LLM or semantic search; no translation, generated summaries or current web search are performed.

The evidence inspector opens existing Reality Passports and original source links for cloud records. Historical source attribution is retained; original collection date remains unknown. Research export includes the actual data and scope limitations. The visible **Refresh data** button also reloads Nexus, without promising that a new record exists. It preserves the V5 opt-in collection behavior.

No OpenAI key, AI API, new npm dependency, or new database migration is required for V6. Use the same two Supabase migrations and existing collector from V5. Without Supabase, the historical comparison works and cloud news/observations are explicitly unavailable. The Nexus graph is interactive SVG, not a new 3D renderer. Before public release, add request rate limits and caching for the bounded research endpoint; one research request can read three news pages and nine country-source pages.

**V6 verification:** 42 automated tests passed (35 retained, seven new); build syntax and local HTTP checks passed. Cloud archive responses tested with synthetic fixtures only. Browser navigation was blocked by the environment; final visual and end-to-end interaction testing, actual cloud migration, live collection and public deployment remain unverified. No online database or repository was modified.


## V7 Singularity — satellite surface, perspective worlds and natural events

V7 retains the V6 research, seven exploration worlds, Genesis and Nexus; it adds the **Worlds** orbital portal (ten destinations including the new natural-event tracker). The header still exposes **Refresh data**. Mobile navigation consolidates Genesis, Pulse and Nexus in the portal, and reduced-motion settings disable decorative animation. The new visual shell is intentionally dark with white typography and blue highlights.

Earth defaults to a historical NASA Earth Observatory Blue Marble Next Generation composite. The original 5400×2700 `bmng.jpg` distributed with Matplotlib Basemap was resized to 4096×2048 and is bundled locally. NASA's Blue Marble Next Generation imagery is derived from 2004 satellite observations; the exact month of the bundled copy and original collection timestamp are unknown. Credit NASA Earth Observatory: https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/. The asset's provenance is in `public/data/blue-marble.provenance.json`. Choose **Earth surface** to switch back to Natural Earth boundaries. Lighting and the atmosphere glow are rendered, not measurements of present sunlight or weather. GPU shader and software fallback both support the satellite surface. Terrain elevation and live satellite/cloud feeds are not implemented. The archive timeline changes recorded data overlays, not the date of the background image.

Global Economy, Living Earth and Connected World now use separate rotatable, perspective-projected 3D geometry rendered with Canvas (not full WebGL scene engines): cuboid towers for GDP/other values, a spatial branching continent canopy, and a radial spectrum of published percentages. Drag to rotate, scroll to zoom, select a data marker or use the country dropdown. These are visual encodings, not physical cities, forests or actual cable routes. Universe remains an illustrative solar system model; Pulse, Genesis, Nexus and the natural-event tracker remain interactive interfaces rather than independent photorealistic 3D environments.

### Additional automated worldwide source

NASA EONET v3, https://eonet.gsfc.nasa.gov/docs/v3, is now the thirteenth scheduled collector. It requests a bounded sample (up to 100 open and closed events from the preceding 30 days) every 15 minutes, without a country filter. EONET provides curated event metadata, not exhaustive hazard coverage or official emergency warnings. Geometry dates are dates of reported locations rather than verified onset times. Point coordinates are validated; polygon-only events remain in the archive without a fabricated center. The original provider and supporting URLs are retained. Opening **Worlds > Natural events** displays the latest archive page, category filters, source links, Reality Passport fields, and a focus control for the reported coordinates. The country panel remains separate from the focused event. The collector stores revisions through the existing Supabase functions. No paid AI key is required.

### Deploy V7 into a dedicated staging project

For a fresh database apply the two existing migrations in order, then `supabase/migrations/20261209110000_singularity.sql`. For an existing V5/V6 schema apply **only** the new migration. Redeploy `collect-world` including the new shared `eonet.mjs`; ensure the original Cron schedule is active rather than adding a second schedule. No production changes were made. Existing credentials remain server-only. The Node-capable host and Supabase requirements are unchanged. Do not use a different Brave Heart database. Follow the earlier privilege tests and review cron instructions before activation.

### Guardrails and validation

The Node API now uses bounded in-process per-socket limits (90 API requests per minute, 12 research requests per minute), a 30-second bounded coalescing cache for research, and more restrictive static-response headers including a Content Security Policy. Requests behind a reverse proxy may share the socket address; implement verified proxy identity and upstream rate limiting before production. These are basic safeguards, not a production security audit. Public collection-triggering refresh remains disabled by default. No paid AI service was added.

**V7 release checks:** 49 automated tests including EONET normalization, unknown/polygon coordinates, migration registration, rate limiting, caching and satellite asset serving; syntax checks and HTTP checks pass. Browser navigation was blocked by administrator policy; actual rendered appearance, browser interaction, GPU shader execution, mobile layout, real Supabase migrations, live EONET and other external feeds, Cron, and online deployment remain unverified. The package is a runnable local build, not a publicly deployed or production-certified platform. Synthetic fixtures exist only in tests. No online database or repository was modified.

## V8 Infinity — Planetary laboratory (current release)

Select **Infinity** in the header or **Infinity Lab** inside Worlds. Five tabs support distinct visualizations:

- Orbit: NASA EOSDIS GIBS WMS true-color MODIS imagery (Terra or Aqua), requested UTC day. Retrieves a 1024×512 JPEG using a fixed worldwide extent and allows applying that image to the interactive spherical Earth. Requested imagery day does not establish exact acquisition time, full coverage or that imagery exists for every date. The historical Blue Marble image and boundaries remain available offline. Select the historical satellite option to return from a dated texture. Source: https://nasa-gibs.github.io/gibs-api-docs/python-usage/.
- Terrain: 7×7 sampled elevation grid from Copernicus DEM GLO-90 (2021 release) via Open-Meteo. Drag or use Rotate terrain to inspect vertically exaggerated geometry. Samples may be null; missing faces are not filled. This is not a continuous terrain tile, a live elevation measurement, or a navigation aid. Provider documentation: https://open-meteo.com/en/docs/elevation-api. Copernicus DEM DOI: https://doi.org/10.5270/ESA-c5d3d65.
- Atmosphere: location-specific current model estimates of temperature, humidity, precipitation, cloud cover and wind speed, with model valid time and model grid coordinates. Not direct station observations. https://open-meteo.com/en/docs.
- Oceans: hourly model forecasts of wave height, wave period and direction, including valid times and grid location. Not measured waves, real-time tracking, or safe navigation guidance. https://open-meteo.com/en/docs/marine-weather-api.
- Space weather: NOAA SWPC estimated planetary three-hour Kp index. It is a global index, not a location-specific forecast. Source: https://www.swpc.noaa.gov/products/planetary-k-index. The new 15-minute scheduled source `noaa:kp` is archived by the existing Genesis collection engine (14 scheduled jobs total). The laboratory also offers an on-demand lookup. The normalizer supports NOAA's object format and legacy header/row format; no unsupported values or publication times invented.

**No paid AI dependencies or additional npm packages.** NASA and NOAA integrations do not require an API key. The hosted Open-Meteo free API is restricted to non-commercial use, even though its underlying data is CC BY 4.0. To test the three Open-Meteo tabs in an eligible non-commercial preview, set `BH_OPEN_METEO_PREVIEW=1` in the server-only `.env`. These tabs remain explicitly disabled by default; do not enable the hosted free endpoints for commercial use. A licensed or self-hosted provider adapter would require separate integration and validation. Source coverage and provider terms are not guaranteed. Attribution: Open-Meteo https://open-meteo.com/; CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. The terrain visualization is transformed/exaggerated.

**Provenance:** All new on-demand responses contain a Reality Passport with provider URL, UTC retrieval timestamp, request date or requested coordinates, SHA-256 of exact response bytes, collection method and explicit non-persistent status. Model times and coordinates are separate from the query and collection time. Export observation JSON to retain the result and its passport; a dated globe image's passport is also included in the world export. On-demand results use a bounded, five-minute memory cache and are NOT written to the Supabase archive. The scheduled NOAA Kp records use the full existing persistent archive and revision mechanism. Refresh can return cached results, and does not promise a new observation. The visible header refresh is retained, and Infinity has its own Load observation control (inside the modal), including loading and failure states. API endpoints validate parameters, restrict outbound provider hosts/layers, disallow redirects, bound response size and apply existing per-process request limits. Production gateway quotas and security tests remain necessary.

**Upgrade:** review/apply `20261209120000_infinity.sql` to the dedicated staging database after the first three migrations have been applied; redeploy `collect-world` with the updated shared source files and deploy the Node application. Do not create a duplicate cron schedule. Verify the new source appears in Genesis, then validate actual collection and permissions before production. No SQL was executed, no GitHub files changed, and no hosting or database project was modified during this build.

**V8 validation:** 58 automated tests passed, including nine new tests for dates/allowlisted imagery parameters, model coordinate bounds, 49-point elevation grids, null preservation, NOAA format normalization, exact-byte source hashing, image validation, offline endpoint checks and marine forecast validation. `npm run build` syntax checks passed. Tests use isolated fixtures, not actual current observations. Direct live NASA GIBS and NOAA requests returned HTTP 503 from the local adapter; actual remote data and the Open-Meteo provider remain unverified. Chromium navigation was blocked by administrator policy, so final visual layout, GPU texture switching and browser interaction testing are release gates. The UI is an implemented spatial laboratory, not a complete photorealistic 3D world or live satellite video. No public deployment has been performed.

## V18 Reality OS
See [RELEASE_V18.md](RELEASE_V18.md) for implementation scope, data-provider terms, optional API setup, database migration, scheduler and test instructions. New direct navigation: News, Movies & drama, Security, Workspace, Customize / Edit Platform. No paid AI API is required. No unconditional free-forever or unlimited third-party service guarantee. Enable optional providers only where the applicable terms allow your use; no billing upgrade is required to use the local core.

## V19 - Atlas Prime
World Atlas adds 35 economic, financial, technological, social, environmental and governance indicators, same-year country rankings, published wealth references, Nobel achievements and global MET Norway forecast integration. See `RELEASE_V19.md` for source terms, configuration and verification limitations. Atlas retrievals are on-demand and cached in memory; V18 cloud architecture is unchanged. Set `BH_MET_CONTACT` privately only after accepting the provider terms. No mandatory paid API.

## V20 — Knowledge Continuum
See [RELEASE_V20.md](RELEASE_V20.md). Run `npm start`, then open Knowledge or Atlas. New keyless provider adapters, eleven domains and 62 World Bank indicator definitions. Optional Supabase snapshot migration; live sources and cloud integration remain unverified.
