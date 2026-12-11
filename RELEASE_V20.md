# BH World Engine V20 — Knowledge Continuum

V20 builds on the V19 Atlas Prime project rather than replacing it. The previous modules and their configuration remain in the package. Node.js 22.13+ is required. No new npm dependencies or paid API subscriptions are required by the new Knowledge module.

## New functionality

- Knowledge opens an eleven-domain explorer: global finance, education, innovation, sports, history, culture, tourism, infrastructure, agriculture, healthcare, and natural resources.
- Select a country/territory and a supported statistical group. Atlas now defines 62 unique World Bank indicators (35 inherited and 27 new), with units, observation years and source links. New groups include financial depth, education, innovation, tourism, transport, agriculture, healthcare capacity and resource rents/water/energy. Rankings are accessible through the existing Atlas ranking interface.
- Finance retrieves dated currency reference rates (not executable prices or live market quotes). Education, sports, history, culture, tourism and infrastructure request bounded country-specific Wikidata reference samples. Innovation and healthcare retrieve recent worldwide scholarly metadata from Crossref. Agriculture and natural resources use national statistics. No medical recommendations, personalized investment advice, betting or trading execution is provided.
- Rotatable 3D-coordinate Canvas field, selectable records, Reality Passport, keyboard rotation, responsive layout, and source-aware refresh. Where every displayed record has valid coordinates, the field positions records on a globe-like sphere; otherwise it is a schematic arrangement, not geographical location or comparative magnitude. Four bundled, sourced historical reference records remain available for selected countries when providers fail. No invented live results.

## Sources and coverage

| Source | Use | Limits |
|---|---|---|
| World Bank: https://data.worldbank.org/ | Country indicators and annual rankings | Missing countries/years and discontinued series are possible; not live quotes |
| Frankfurter: https://frankfurter.dev/ | Currency reference rates | Supported base/quote pairs only; dated reference observations |
| Wikidata: https://www.wikidata.org/ and https://query.wikidata.org/ | Country-linked public reference entities | Community-maintained data; exact-class queries and up to 40 selected entities, not exhaustive or ranked |
| Crossref: https://www.crossref.org/documentation/retrieve-metadata/rest-api/ | Research publication metadata | Up to 20 recent matching works per predefined topic; not a systematic review, country filter or evidence of medical effectiveness |
| UNESCO: https://whc.unesco.org/en/list/ | Linked historical heritage reference | Selected bundled records, not an imported complete catalogue |
| Olympics: https://www.olympics.com/ioc/documents/olympic-games/records-and-medals | Linked historical sports references | Selected documented performances, not live scores or complete records |

The new sources require no API key or payment for these access paths at the time of implementation. Availability, rate limits, service terms, coverage, attribution obligations and hosting costs can change. Follow each provider's policies before public or commercial deployment. Finance does not include live stock/crypto exchanges, sports does not include a live match feed, and there is no comprehensive encyclopedia of all civilizations, leaders, languages or cultural practices. Publication titles and publisher metadata are not full-text articles or validated scientific conclusions.

## Run

Extract the ZIP, open the project directory and run:

```sh
npm start
```

Visit http://localhost:5173. Open **Knowledge** in the existing Reality OS navigation, or **Atlas** for country rankings. Use the country selector, domain tabs and Refresh data. Refresh respects cache expiration and upstream limits. Public data uses bounded in-memory caching and request throttles. No secrets are required for the local launch.

## Optional Supabase snapshots

New migration: `supabase/migrations/20261210100000_knowledge_continuum.sql`. Review and apply to the dedicated staging project after the existing migrations. Set `BH_KNOWLEDGE_ARCHIVE=1` only on the trusted server, alongside the existing server-only Supabase configuration. The new private `bh_knowledge.snapshots` table and service-role-only RPCs retain up to 120 normalized successful provider snapshots, each limited to 200 KB. On source failure a matching archived response can be returned with a stale indicator and its original timestamp. This is not a new scheduled collector, and does not archive all Atlas indicators. The existing 14 expected cloud collectors remain unchanged. Do not expose the service-role secret to the browser. Review grants, quotas and retention before public deployment.

## Verification performed

- `npm test`: 167/167 automated tests passed, including ten new Knowledge tests and updated Atlas catalogue assertions.
- `npm run build`: all JavaScript syntax checks passed.
- Local HTTP smoke checks: homepage 200; health 200; Knowledge catalogue 11 domains and 249 country/territory entries; Atlas catalogue 62 indicators and 249 entries; unknown domain 400.
- Isolated Chromium test: all eleven domains, country selection, a sourced historical record and evidence display, keyboard rotation, mobile overflow and no uncaught JavaScript errors. Used the bundled catalogue/reference data and unavailable-provider fixtures rather than live upstream responses. This does not validate GPU performance or all existing modules' visual behavior.
- Actual local API attempts for finance, innovation, country education metrics and education entities returned 503 in this environment. Live data retrieval and cloud persistence remain unverified. The health route reported `database:not_configured`. No database migration, live deployment or GitHub repository modification was performed.

Reports are included in `reports/`. Synthetic responses exist only in tests; screenshots show the unavailable-source state and an authentic historical reference, not fabricated live records.
