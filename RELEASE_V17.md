# BH World Engine V17 - OMNIVERSE

## What's changed
- Scene-first desktop Earth and spatial world shell, black/blue/white controls with natural imagery unchanged. Responsive scene-first mobile layout, optional evidence panel and expandable layer controls.
- Expanded full-window Cosmos and City flight workspaces with independently hideable evidence, while existing research dialogs remain accessible.
- Universal local reference search spanning countries, IANA reference locations, selected bodies/stars/galaxies, astronomical predictions and all 16 destinations. 702 indexed entries in the test (includes repeated names, not 702 distinct places). No invented search result for missing references; not global street-address search.
- Country and reference-coordinate focus uses existing camera approach with shortest longitude rotation. City handoff uses the selected point. Cosmic search opens the appropriate scale or body; inherited camera movements and scene transitions are reused, with a journey status overlay. This is not one physically continuous flight from a galaxy to a street.
- Object-anchored Canvas labels for the selected geographic value, place coordinate, selected cosmic objects and buildings. Historical dates, sources and fictional or estimated status remain visible. Inspectors and data export remain available for exact information.
- Opt-in locally synthesized ambient audio via Web Audio; no external music, no autoplay, mute on hidden document. Audio context startup and off toggle verified; no acoustic listening test performed.
- Retains existing 14 collector definitions, five Supabase migrations, visible refresh, country boundary zoom, real-map adapters, terrain preview, historical data and all previous destinations. No required paid AI service.

## Verification
Node 22.16.0: 135/135 automated tests passed (128 inherited plus 7 new). Build syntax checks passed. Isolated Chromium browser harness loads the actual application modules and bundled assets, intercepts external API requests as unavailable, uses software rendering and reduced-motion mode. Browser checks: Earth evidence/layer toggles, visible refresh, universal search and Escape dismissal, Kenya 7.3077x zoom, Kigali coordinate-to-city handoff, failed map retrieval, fictional 48-building practice district, building inspector toggle, Saturn close-up and Andromeda route, Geminids event route, optional audio on/off, all 16 portal entries and desktop/mobile dialog smoke checks, no page errors. Desktop and mobile screenshots are application renders. The city screenshot is fictional. Earth imagery is historical NASA imagery; other inherited planetary textures and galactic scenery may be illustrative.

## Remaining release gates
- No configured Supabase database; cloud readiness reports not_configured, ready=false. No migrations executed, no repository modifications, no public deployment.
- Live source data, live city geometry, actual GPU performance, full production security and WCAG audit are not verified by this test. No new live data or full hardware benchmark is claimed. Normal HTTP browser navigation is not established by the isolated harness.
- All previous research workspaces retain their own layouts; not all are independent 3D worlds. High-resolution real regional terrain and facade textures, authorized interiors and uninterrupted physical multiscale travel are not completed. Universal search is limited to the bundled reference index.

## Run
`npm start` then http://localhost:5173. Verify with `npm test`, `npm run build`, and `npm run verify:cloud`. No npm install required. For optional isolated browser regression: Python Playwright and Chromium are required; `BH_CHROMIUM` can identify the Chromium executable. See `scripts/omniverse-browser-check.py`. Screenshots are written to `BH_SCREENSHOT_DIR` or /mnt/data by default. Existing deployment steps remain in README and prior release reports.
