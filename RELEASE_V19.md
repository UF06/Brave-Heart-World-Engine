# V19 - Atlas Prime

V19 extends V18 without changing the existing database schema or removing its 3D renderers. New files: `lib/atlas.mjs`, `public/atlas.js`, `public/atlas.css`, `tests/atlas.test.mjs`. Updated: `server.mjs`, `public/index.html`, `package.json`, `.env.example`, `README.md`. Atlas uses the existing theme variables. Country rankings have perspective-styled bars and accessible tables (not a new mesh-rendered world).

## Features
- 249 country/territory reference entries, 35 World Development Indicators in six categories. Latest non-empty values are separately dated. Country geography filters rely on inherited Natural Earth/Gapminder continent labels; unmatched territories appear in worldwide results only.
- Annual country rankings: selected indicator, year, geographical scope, highest or lowest direction. Only finite reported values from that year, no aggregate regions; tied ranks share a rank. Coverage is explicitly reported. Offline Gapminder history offers population, historical GDP per person and life expectancy for the existing 1952-2007 sample.
- People: ten curated country wealth references from the Forbes March 1, 2026 annual estimates. Not a licensed live wealth feed or complete country/continent ranking. Source links to the publisher's lists; no scraping. Nobel Prize API query (birth country and award category, not nationality or a wisdom ranking). No objective ranking of wisdom or human worth.
- Weather: worldwide MET Norway Locationforecast point forecasts, model issuance date, forecast UTC/local times, temperature, humidity, wind, cloud and precipitation with forecast interval. Configured contact required. No API key or billing. Cache for at least three hours and any later Expires timestamp. Forecasts are model estimates, not observations or official local warnings.
- On-demand data and evidence receipts are cached in bounded process memory. V18 Supabase integrations are retained; new Atlas data are NOT persisted to Supabase or scheduled yet. Existing data refresh triggers active Atlas workspace reload; cache policies remain respected. Historical archive original acquisition timestamps are unknown.

## Provider documentation
World Bank: https://datahelpdesk.worldbank.org/knowledgebase/articles/889392 and https://datacatalog.worldbank.org/public-licenses (check individual indicator terms). Nobel: https://nobelprize.readme.io/reference/laureate and https://www.nobelprize.org/about/developer-zone-2/. MET Norway: https://api.met.no/doc/TermsOfService and https://api.met.no/doc/locationforecast/FAQ and https://api.met.no/doc/License. Wealth: https://www.forbes.com/sites/asia-alexander/2026/03/11/the-richest-billionaire-in-each-country/ and https://www.forbes.com/sites/chasewithorn/2026/03/10/forbes-worlds-billionaires-list-2026-the-top-200/. Dated facts were reviewed on December 10, 2026; estimated wealth changes over time. No mandatory paid APIs; provider access and terms may change.

## Verification
- Node 22.16.0: 157/157 automated tests passed (147 inherited + 10 Atlas tests). All syntax/build checks passed. New provider-response tests use synthetic fixtures only; fixtures never displayed as actual observations.
- Local HTTP checks: catalog 249 entries and 35 indicators; 2007 historic population ranks returned 142 real archived country rows (China first in that sample). Health endpoint returned database not_configured.
- Live World Bank and Nobel endpoint checks returned HTTP 503. MET forecast intentionally disabled pending an authorized contact. No current forecast was retrieved.
- Chromium direct and routed browser navigation blocked by administrator; visual/mobile/interaction QA not completed. No browser screenshots claimed.
- No online Supabase migration or deployment, and no GitHub changes. New modules require further live provider, frontend and production verification.

## Start
Node 22.13 or newer. Run `npm test`, `npm run build`, `npm start`; open http://localhost:5173. Select World Atlas or World leaders, or Full country intelligence from the globe. In Atlas choose Weather forecasts. To enable MET, an authorized operator reads and accepts its terms and sets BH_MET_CONTACT to a genuine contact URL or email in private .env. Never commit private credentials. No new migration is required for the on-demand workspace. Existing six V18 migrations still required for V18 cloud capabilities.
