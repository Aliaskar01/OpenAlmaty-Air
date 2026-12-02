# OpenAlmaty Air — Architecture

Member A: Tech Lead / Developer. Technical implementation prepared with Codex assistance; see TECHNICAL-AI-USAGE.md.

## System overview

This is a buildless, static web application for five Kazakhstan cities. It presents environmental context and school activity guidance in English, Russian and Kazakh. A browser can operate without an OpenAQ key by querying Open-Meteo. GitHub Actions optionally obtains station observations and publishes a sanitised JSON snapshot alongside the site.

There is no application backend, database, account system or student-data collection. The Node development server is local tooling only; production hosting is GitHub Pages.

## Technology stack

- Semantic HTML5, CSS Grid and responsive CSS, system fonts and local SVG assets.
- Vanilla JavaScript ES modules and browser Fetch/AbortController/Intl APIs.
- Node.js 22 or newer (24 in CI), built-in node:test, no application dependencies.
- GitHub Actions and GitHub Pages; JSON and WGS84 coordinates.

## Architecture diagram

```mermaid
flowchart LR
  Secrets[GitHub Actions Secret] -->|server environment only| Fetch[Snapshot script]
  OpenAQ[OpenAQ v3] -->|discovery, licences, latest observations| Fetch
  Model[Open-Meteo / CAMS] --> Fetch
  Fetch -->|environmental JSON only| Artifact[Static Pages artifact]
  Code[Reviewed default branch] --> Checks[Lint and node:test]
  Checks --> Artifact
  Artifact --> Pages[GitHub Pages]
  Pages --> Browser[Browser / ES modules]
  Model -->|public no-key request| Browser
  Browser --> Validate[Validate source, units, values and time]
  Validate --> Dashboard[PM2.5 and separate model AQI]
  Validate --> Advisor[Fresh AQI category → school guidance]
  Preferences[localStorage: city and language only] <--> Browser
```

## Component responsibilities

| Component | Responsibility |
| --- | --- |
| index.html / css/styles.css | Accessible structure, visual hierarchy, responsive layout |
| js/app.js | DOM rendering, language and city controls, request cancellation, in-memory cache |
| js/cities.js | Five verified city centres and localised city names |
| js/translations.js | Complete dictionaries and lookup; no runtime translation service |
| js/api.js | HTTP timeout/error handling, schema validation, source selection and fallback |
| js/aqi.js | AQI category boundaries, freshness and guidance eligibility |
| scripts/fetch-air-quality.mjs | Secret-bearing OpenAQ calls, model snapshot, provenance, atomic output |
| scripts/build.mjs | Explicit static-file allowlist and repository-link injection |
| scripts/lint.mjs | Syntax checks and lightweight unsafe-pattern/style checks |
| scripts/serve.mjs | Loopback-only development preview, including a repository subpath |

## Data flow and source selection

1. The browser loads the same-origin JSON snapshot and public model endpoint concurrently. Each request has a ten-second timeout.
2. Records must match the selected city, declared source, units, finite nonnegative concentration and a timezone-bearing timestamp. Future times beyond five minutes are rejected. Malformed AQI becomes unavailable, never zero.
3. Recent OpenAQ PM2.5 takes precedence for the concentration card. Otherwise a recent model concentration is used. An old value may remain visible with its original time and an explicit stale label.
4. AQI always comes from a **separate Open-Meteo model record**, even when the primary concentration comes from a station. Both cards show their own source and time. The school recommendation explicitly refers to the model AQI.
5. On a model request failure, a validated model snapshot or same-city in-memory value is used and labelled cached. It expires for guidance exactly like live data.
6. If no usable AQI exists, the UI states that guidance is unavailable and asks users to check official local information. Missing data never produces a clean-air claim.

City switching aborts prior requests and uses a monotonically increasing request ID to prevent out-of-order results from overwriting the newest selection. Language switching renders immediately without refetching. Expiry is re-evaluated every minute and when a background tab becomes visible.

## OpenAQ integration

The script discovers locations using WGS84 centre/radius queries (25 km, Kazakhstan, PM2.5 parameter 2). It examines up to five closest eligible stationary sites from the first 100 discovery results. These limits control API cost; they are not an exhaustive survey. Sensor IDs are read from metadata and joined to `/locations/{id}/latest` records, never hard-coded.

Only matching PM2.5 sensors with supported mass-concentration units are used. The newest valid candidate is selected; this is one station, not a city average. Station/provider attribution, IDs, measurement time and applicable licence metadata are retained. The script queries licence metadata and only exports observations with explicit redistribution permission and an HTTPS licence URL. Licence dates are checked against the measurement date. The station detail panel exposes licence attribution. Member B must still review upstream terms, including share-alike requirements.

429 and HTTP failures stop subsequent OpenAQ city requests for that run. Other failures can skip a station. There is no aggressive retry loop. Open-Meteo remains independent. No-key, no-station and failure outcomes are recorded as nonsecret status codes. Existing valid records can survive an unsuccessful update without changing their measurement timestamps.

## AQI methodology and school guidance

The application retrieves Open-Meteo's documented `us_aqi`, requests the global CAMS domain, and rounds the returned nonnegative numeric index before classification. It does not implement a competing concentration-to-index conversion. The provider's consolidated index is the highest pollutant sub-index; particulate sub-indices use the preceding 24-hour average. Current PM2.5 is a separate concentration at the model valid time, not that averaging window.

| Rounded US AQI | Category | School activity adaptation |
| --- | --- | --- |
| 0–50 | Good | Usual outdoor activities |
| 51–100 | Moderate | Watch unusually sensitive students |
| 101–150 | Unhealthy for sensitive groups | Reduce prolonged/intense activity; add breaks |
| 151–200 | Unhealthy | Consider indoor PE; modify all outdoor activity |
| 201–300 | Very unhealthy | Move activities indoors or reschedule |
| 301+ | Hazardous | Avoid outdoor physical activity; follow local directions |

The first five rows adapt EPA/AirNow school guidance. The hazardous row is a conservative project extension informed by AirNow's hazardous category; it is not quoted as a sixth row from the 2014 school guide. Indoor particle filtration and local instructions matter. This application is informational, not a medical recommendation, regulatory assessment, or school closure authority.

Three hours is an explicit project expiry policy, not an official health threshold. A model timestamp describes the time the estimate represents; it does not certify when the model run was issued. No single OpenAQ concentration is ever classified against 24-hour breakpoints. Reference URLs and coordinate evidence are in SOURCES.md.

## Privacy, accessibility and security

Only `city` and `language` are persisted in localStorage. Measurements are cached in memory, not browser storage. No analytics, third-party fonts, maps, GPS requests, accounts or student records are included. The hosting provider and Open-Meteo necessarily receive normal connection metadata such as IP addresses.

The key is read exclusively from `OPENAQ_API_KEY` in the snapshot process and sent in the OpenAQ request header. Raw provider responses, headers and environment variables are never logged. Production includes only an explicit allowlist of static files; Node scripts, tests, Git metadata and environment files are excluded. Untrusted strings are rendered with textContent, links are HTTPS-filtered, and CSP restricts scripts and connections.

Labels, landmarks, native controls, skip navigation, focus indicators, textual categories, live status announcements, reduced-motion handling and responsive layout support WCAG 2.1 AA principles. This is not a claim of certified WCAG conformance; screen-reader and native-language review remain human acceptance tasks.

## Testing and deployment

Node tests use injected fetch mocks, covering categories, invalid inputs, expiry, translations, city configuration, provider selection, cancellation, HTTP/network/timeout/rate-limit errors, OpenAQ discovery joins, licensing and key isolation. Tests never require a live API or secret. Lint runs Node syntax validation plus small explicit project rules; it is not a full ESLint replacement. Browser QA results are recorded in VERIFICATION.md.

CI runs on pushes and pull requests. Pages deployment runs only on the repository's actual default branch, with checks before snapshot generation and packaging. The deploy job alone needs Pages/id-token write permissions. Protect the default branch and the `github-pages` environment so teammates review changes before deployment. Hourly and manual data updates call the same deployment workflow and publish a refreshed artifact, with no automated Git commits or main-branch merges. All asset URLs are relative.

## Technical limitations and future improvements

- No authenticated live OpenAQ verification occurred without a user-supplied secret; mock tests establish expected API behaviour, not actual local station availability.
- Station coverage and licence availability are variable; bounded discovery can miss a suitable site.
- CAMS global has roughly 45 km resolution and cannot resolve a school playground or indoor air.
- No NowCast, sensor calibration, quality-flag interpretation, historical charts or prediction engine is implemented.
- A scheduled runner can be delayed/disabled; a static snapshot alone does not guarantee live data. A failed deployment leaves the previous Pages artifact online. A successful no-data deployment still allows browser model fallback.
- The device clock controls freshness. Browser-clock tampering or major skew can invalidate it.
- No offline-first service worker, formal medical validation, native-speaker approval, DPG registration or licence certification is claimed.

Possible next work: provider quality flags, better station selection/pagination, independently validated rolling windows, school-specific monitored locations without student data, accessible trend charts, and community-led translation review.
