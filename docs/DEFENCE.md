# Technical defence guide

## Explain the project in one minute

OpenAlmaty Air turns open environmental information into understandable school activity guidance for five Kazakhstan cities. It is a static HTML/CSS/JavaScript application on GitHub Pages. A browser can retrieve a public air-quality model without a secret. GitHub Actions optionally obtains OpenAQ station observations with a protected key and publishes only environmental JSON. The interface keeps station PM2.5 and model AQI separately sourced. Guidance follows a validated, sufficiently recent model AQI category. Unavailable or stale data produces a cautious information message, never a claim that the air is clean.

## Main decisions to understand

- **Vanilla JavaScript:** the UI has a few selectors, data cards and deterministic rules. Native modules keep the dependency surface and explanation manageable.
- **Architecture:** UI, translations, city configuration, data access and category logic are separate modules. The same validation helpers are reused in Node snapshot generation and browser rendering.
- **Retrieval:** Actions reads the OpenAQ secret, discovers actual sensors, validates observations and publishes JSON. The browser reads that snapshot and queries Open-Meteo concurrently.
- **PM2.5 versus AQI:** PM2.5 is a particle mass concentration in µg/m³. AQI is a dimensionless communication index. A single instantaneous PM2.5 value is not a valid 24-hour AQI input.
- **Recommendations:** the provider's AQI is rounded, assigned to one of six categories, and mapped to adapted school guidance. Missing or stale model AQI disables normal guidance.
- **Key protection:** the browser never receives the key. It exists in an Actions secret/environment and an HTTPS OpenAQ request header. Only selected environmental fields are written publicly.
- **Actions versus Pages:** Actions runs checks and data collection; Pages serves the resulting static files. Neither creates a dedicated runtime backend for visitors.
- **DPG alignment:** accessible design, open standards, environmental data attribution, multilingual text, minimal storage and explicit uncertainty support DPG principles. Alignment is not certification; Member B must supply the software licence and governance work.
- **Failure behaviour:** provider errors are translated, a source-labelled cached value may be shown, and timestamp checks still apply. Older requests cannot overwrite a new city selection.
- **Limits:** model grids are coarse, station coverage is uneven, translations need human review, and this is neither clinical guidance nor an official Kazakhstan school policy system.

## Fifteen likely questions

| Question | Concise answer |
| --- | --- |
| 1. Why did you avoid React? | The MVP has limited UI state. Native modules are sufficient, lighter and easier for our team to explain and maintain. |
| 2. How can a static site use a secret API key? | The browser does not use it. A GitHub Actions process fetches data and publishes a safe static snapshot. |
| 3. Does the app work without OpenAQ? | Yes. It queries Open-Meteo's public model API and labels its estimates explicitly. |
| 4. Are PM2.5 and AQI interchangeable? | No. PM2.5 is a concentration; AQI is a derived index with pollutant-specific averaging rules. |
| 5. Why not calculate AQI from the latest station value? | One observation does not satisfy a 24-hour window or validated NowCast methodology. We show AQI as unavailable for that station. |
| 6. Where does the displayed AQI come from? | Open-Meteo's documented consolidated US AQI. Its source is separate from any station PM2.5 shown alongside it. |
| 7. What if the model says Good but station PM is high? | They represent different inputs, places and averaging windows. We do not reconcile them into a new index or claim the station is safe; the model-based advice and limitations stay explicit. This is an important future validation task. |
| 8. Why use a three-hour expiry? | It is a conservative, transparent MVP rule for current guidance, not an official health standard. It needs stakeholder validation. |
| 9. What happens during an outage? | Valid snapshots or memory data can remain visible with their original times. Without recent AQI, normal activity guidance is withheld. |
| 10. How do you prevent city-switching races? | AbortController cancels prior fetches, and a request counter rejects late results. |
| 11. What personal data do you store? | Only city and language preferences locally. No student records, account, analytics or precise location. Providers still see connection metadata. |
| 12. How did you test it? | Node tests mock API success/failure and edge cases. Lint checks syntax and explicit rules. Browser results and limitations are recorded in VERIFICATION.md. |
| 13. How is deployment reviewed? | CI runs for pull requests. Deployment is limited to the default branch and should be protected by repository/environment review rules. |
| 14. Is this already a certified Digital Public Good? | No. It follows relevant design principles; licensing, governance, review and any formal submission are separate team work. |
| 15. What did AI do, and what did you do? | Codex assisted with code, documentation and checks described in TECHNICAL-AI-USAGE.md. No human review or student-authored code is claimed without evidence. I must understand and verify the implementation before presenting it. |

## Suggested demonstration

Open the dashboard, identify the model label and timestamp, change city, switch EN/RU/KK without reload, open the station/source detail, explain the AQI scale, then demonstrate a cached or unavailable state. Use real current data for normal screenshots. If a test fixture is used during a demo, label it explicitly as simulated and never describe it as a current measurement.
