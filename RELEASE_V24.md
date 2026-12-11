# BH World Engine V24 — REALITY BEYOND

## Start
Node.js 22.13 or newer. Extract the full source, preserve the existing .git and private .env files if updating a repository, and run `npm test`, `npm run build`, `npm start`. Open http://localhost:5173 and select **Reality Beyond** in the main header. No new paid dependency or database migration. Existing V23 functionality is retained in the source; complete end-to-end regression is not established.

## New working functionality
- Earth through time: rotate the NASA historical satellite-textured sphere, select a country and view its historical population, life expectancy or GDP per capita. Play or scrub twelve actual archive years (1952–2007, every five years). No interpolated observations. Square-root marker height uses a fixed metric scale across the archive. Only records with mapped coordinates are shown; 135 mapped records in the 2007 population view. The Earth texture is historical 2004 imagery, not the imagery of each selected year. Values and the source are separately available as text.
- Regional imagery: request NASA GIBS MODIS Terra true-color imagery for a location, a date and a bounded angular extent (0.5, 2, 8 or 20 degrees). Displays the returned image as a spatially tilted plane with a Reality Passport, including exact requested bounds, retrieval time and SHA-256. This is not terrain elevation or street-level imagery. Requests near poles/dateline are clipped. Existing optional sampled terrain and city geometry modules remain unchanged.
- Forecast laboratory: time-series playback of actual MET Norway model samples when configured. Temperature, cloud fraction, local wind direction and speed, and precipitation totals with interval are available. Cloud geometry and direction arrow are schematic local visual encodings, not measured cloud volumes or a global gridded wind field. Requires the existing BH_MET_CONTACT setting and compliance with MET Norway terms. No key or billing required for that integration.
- Cosmos Moon close-up: optional NASA lunar color map retrieval via a fixed NASA SVS endpoint. The original illustrative map remains identified as illustrative if the source fails. The retrieved LRO-derived 2025 color composite is optimized for visualization rather than scientific measurement. No authentic lunar asset is bundled: direct download was blocked in this environment. Existing renderer samples retrieved maps internally at 1024 x 512.
- Release diagnostics: tests the existing V23 WebGL shader and draw path with a pixel readback on the device where the application runs. A passing draw is not proof of hardware acceleration. Cloud gate separates registered collectors from recorded successful collection runs. A recorded success alone does not establish freshness or security.
- New source routes are fixed allowlisted upstreams with bounded payloads, timeouts, cache and request limiting. No user-supplied external URLs are fetched. Imagery is cached in memory only; no new cloud persistence is claimed.

## Sources
- Gapminder archive: https://www.gapminder.org/data/
- NASA Blue Marble: https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/
- NASA GIBS: https://www.earthdata.nasa.gov/data/projects/gibs
- NASA CGI Moon Kit: https://svs.gsfc.nasa.gov/4720/
- MET Norway Locationforecast: https://docs.api.met.no/doc/locationforecast/datamodel
- MET Norway terms: https://api.met.no/doc/TermsOfService

## Verification
- 200 automated Node tests passed (190 inherited + 10 new). Build syntax checks passed. New tests cover geographic bounds, validation, JPEG envelope and provenance using a local test fixture, source failures, historical samples, coordinates, wind direction, forecast normalization, release assessment and HTTP methods.
- Isolated Chromium harness passed history selection and playback, keyboard rotation, source failure states, cloud readiness output and mobile overflow checks; no JS exceptions. Screenshots depict actual bundled historical observations, not generated mockups. Browser harness substitutes unavailable provider responses, not successful live retrieval. It is not a full application browser regression.
- Chromium did not initialize WebGL, even with SwiftShader requested; actual GPU execution not verified. No new benchmark of hardware frame rates is claimed.
- NASA lunar asset download failed because external DNS was unavailable. Live regional imagery and MET Norway responses not verified. Cloud readiness: database not_configured, 14 expected collectors, zero verified runs in this environment.
- No Supabase migration was applied, no GitHub repository changed, no hosting provisioned. No .env file or production secret included.

## Outstanding backlog / release gates
1. Authenticate a separate Supabase project, review and apply missing migrations, enable nonduplicated scheduled jobs, inspect real successful collection and source freshness, verify private account isolation and RLS. Use existing README instructions and `npm run verify:cloud`; in V24 also use Reality Beyond > Release diagnostics > Check recorded collections. Supabase may require appropriate account eligibility. No automatic paid upgrades.
2. Host the actual Node server on an eligible service or own server, configure backend environment variables privately, verify HTTPS and public routes. No promise of permanently free hosting or unlimited third-party access.
3. Run WebGL draw/readback on a real supported browser, then benchmark sustained frame time and test context loss, reduced motion, and GPU fallback across representative devices. Existing volumetric shader remains unverified here.
4. Replace remaining illustrative planet maps with properly licensed authentic assets; verify retrieval and source coverage. High-resolution regional terrain tiles, real photogrammetric city exteriors and authorized interiors remain unfinished. The regional image viewer is not a substitute.
5. Complete continuous globe-to-street and cross-scale physical flight; existing handoffs remain. Expand independent immersive research workspaces and authentic architectural materials. Global animated gridded weather/ocean fields and live weather alert coverage remain incomplete. The new forecast playback is point-based only.
6. Expand comprehensive worldwide live news, entertainment, scientific, human-achievement and financial coverage subject to free-provider licensing and quotas. Complete persistent archive coverage for all new sources. No fabricated missing records. Comprehensive security, accessibility and end-to-end audits still required.
