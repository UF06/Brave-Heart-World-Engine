# BH World Engine V22 — REALITY ARCHITECT

## Start
Node.js 22.13 or newer. Extract the package, open its folder in VS Code, run `npm test`, `npm run build`, then `npm start`. Open http://localhost:5173. Choose Knowledge or World leaders; select Immersive view, click a spatial record, and use Quality to cycle auto / low / high. Escape exits immersive view. Existing .env settings and Supabase migrations are retained. Do not commit secrets or runtime data.

## Implemented changes
- `public/architect-core.js`: fifteen camera presets, shortest-path yaw interpolation, logarithmic zoom, smoother camera easing, bounded label placement and resolution budget, lighting model and new architectural geometry around existing knowledge scenes.
- `public/civilization.js` and `.css`: scene-specific atmospheric gradients, architectural platforms and columns, edge lighting, revised typography, optional expanded scene view, rendering quality control, selected-object leader lines and animated focusing. Original numeric tables and source inspection remain available outside the expanded view. Rendering uses actual XYZ geometry, not background pictures.
- `public/knowledge.js`, `public/atlas.js`, `lib/knowledge.mjs`: V22 integration and 18 domain reference entries for six distinct UNESCO World Heritage properties (Great Wall, Taj Mahal, Petra, Acropolis, Historic Centre of Rome and Pyramid Fields from Giza to Dahshur). Dates are explicitly UNESCO inscription years, not dates of construction; original official links preserved. Entries are repeated across history, culture and tourism, not 18 distinct sites.
- V21 Earth, Cosmos, City, astronomy, news, cinema, editor and other workspaces are retained rather than rewritten. Seven existing migrations and 14 expected Genesis collectors retained. No additional paid service or API key required. No new migration.

## Verification
- 182/182 Node tests passed (175 inherited + 7 new); syntax/build checks passed.
- Local HTTP `/api/health`: version 22.0.0, running, database not_configured, ready false, 14 expected collectors.
- Direct localhost browser navigation blocked by administrator policy. Isolated Chromium test using actual Atlas and Knowledge modules, local historical records and explicit unavailable-provider fixtures passed: 11 domain tabs, orbital navigation, heritage selection/evidence, expanded scene, quality switching, Escape dismissal, keyboard rotation and 390px mobile overflow check. No browser errors recorded in this test. `scripts/architect-browser-check.py` and `reports/browser-v22.json` preserve the test approach/results. The screenshots are actual isolated renders, not generated designs.
- 30 sampled ranking software draws averaged 2.56 ms of JavaScript drawing time. Not a sustained FPS, hardware GPU or full application benchmark. More decorative geometry adds rendering work compared with V21.
- `npm run verify:cloud`: database not_configured, ready false. No online database or repository modified. No public deployment performed. Live provider retrieval not tested successfully.

## Limitations
Architectural scenery and atmospheric light effects are schematic. No volumetric ray-marched lighting, photorealistic monument models, new authentic global textures or seamless physical flights added. Software painter sorting can produce visible overlapping-face artifacts. GPU path, complete end-to-end browser navigation, live Supabase ingestion, public hosting, full security/accessibility audits and broader real-time data coverage remain outstanding. The prior provider eligibility and licensing restrictions continue to apply. The ranking screenshots show actual 2007 Gapminder historical values, not current rankings.
