# Verification record

Performed by Codex on 2026-12-02. No human/student testing is implied.

## Automated and live checks

| Check | Actual result |
| --- | --- |
| Node runtime | v24.22.1, locally available portable runtime |
| npm | 12.2.3, downloaded from the official npm registry into workspace tooling; system install unchanged |
| npm test | 41 passed, 0 failed, 0 skipped |
| npm run lint | 14 JavaScript files passed syntax and lightweight safety/style rules |
| npm run build | Successful; static site written to dist/ |
| Workflow YAML | All three files parsed using PyYAML; no actual GitHub workflow run claimed |
| Git whitespace check | git diff --check passed |
| Live snapshot generation | Five real Open-Meteo model records; all five OpenAQ statuses were no-key |
| Coordinates | Five city centres verified using live Open-Meteo Geocoding results |
| Local serving | Application served at /OpenAlmaty-Air/ with relative assets |
| Built artifact in browser | dist/ served on port 4174 under /OpenAlmaty-Air/: HTTP 200, live AQI loaded, no failed resource responses |

The initial snapshot was retrieved at 2026-12-02 09:37:31 Kazakhstan time (04:37:31 UTC). Its model valid time was 09:00 Kazakhstan time. These are historical verification details, not a promise that the committed values remain current. The UI rechecks freshness at runtime.

## Browser checks

Playwright CLI 0.1.25 with Chromium, Windows. The application was opened under a GitHub Pages-style repository subpath.

All 12 layout combinations passed after correction: EN/RU/KK at widths **320, 390, 768 and 1440 px**. Checks verified no page-level horizontal overflow and no clipped heading/button/select text. One real defect was found first: the long Russian category expanded the AQI grid at 320 px. It was fixed with shrinkable cards, a stacked narrow-screen index layout and a single-column tablet dashboard.

The browser flow script passed 24 assertions:

- Nonempty real PM2.5 and AQI for each of five cities (10 assertions).
- City and language restored after reload; only those two keys in localStorage (3).
- Latest selected city retained during an intentionally delayed earlier response (1).
- HTTP 429 explained; missing AQI withheld normal guidance (2).
- Stale cached AQI marked outdated, normal guidance withheld, cache explicitly labelled (3).
- Network failure shown; no fabricated measurement during a complete outage (2).
- Live data recovered after clearing mocks (1).
- Skip link was the first keyboard target and moved focus to the dashboard (2).

The initial normal live page produced **0 console errors and 0 warnings**. Intentionally failed network/429 requests subsequently produced expected browser network diagnostics; these are not described as a zero-error fault-injection run.

## QA captures

These are ignored local technical artifacts in `output/playwright/`, provided for Member C's review:

- `desktop-en.png` — 1440 × 1100, live Almaty model data and school advice.
- `tablet-kk.png` — 768 × 1024, Kazakh tablet layout.
- `mobile-ru.png` — 390 × 844, Russian mobile header and controls.
- `mobile-ru-dashboard.png` — 390 × 844, Russian mobile dashboard section.

The assistant inspected the rendered captures. Full-page capture produced repeated viewport tiles in this browser environment; final named images above are viewport captures. Do not use an earlier full-page capture as evidence of the page layout.

## Not verified

Authenticated OpenAQ requests and local station availability, GitHub Actions execution, real Pages deployment, team branch-protection enforcement, screen-reader behaviour, native-language approval, formal accessibility conformance and clinical/local-policy suitability remain unverified. Unit mocks prove logic against documented shapes, not actual service availability.
