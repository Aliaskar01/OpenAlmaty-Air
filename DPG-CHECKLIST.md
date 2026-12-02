# Digital Public Good (DPG) Checklist

This document maps **OpenAlmaty Air** to the nine indicators of the [Digital Public Goods Standard](https://digitalpublicgoods.net/standard/). It is the basis for our DPG application and is updated whenever the project changes.

**Legend:** ✅ met · 🟡 partly met / planned · ❌ not met

| # | Indicator | Status |
|---|---|---|
| 1 | Relevance to the SDGs | ✅ |
| 2 | Use of approved open licenses | ✅ |
| 3 | Clear ownership | ✅ |
| 4 | Platform independence | 🟡 |
| 5 | Documentation | ✅ |
| 6 | Mechanism for extracting data | 🟡 |
| 7 | Adherence to privacy and applicable laws | ✅ |
| 8 | Adherence to standards and best practices | ✅ |
| 9 | Do no harm by design | ✅ |

---

## 1. Relevance to the Sustainable Development Goals

OpenAlmaty Air turns open air-quality data into a plain-language recommendation for schools, parents, and residents in Kazakhstan.

- **SDG 3 – Good Health and Well-being:** helps reduce exposure to harmful particulate pollution (PM2.5), especially for children and sensitive groups.
- **SDG 11 – Sustainable Cities and Communities:** makes urban air quality understandable to everyone, not only specialists.
- **SDG 13 – Climate Action:** raises awareness of local environmental conditions and supports data-informed community decisions.

**Evidence:** [README](../README.md), project report.

## 2. Use of approved open licenses

- **Source code:** [MIT License](../LICENSE), an OSI-approved license.
- **Documentation and translations:** contributed under the same repository license.
- **Third-party data:** air-quality data comes from the Open-Meteo Air Quality API (CC BY 4.0), based on CAMS ENSEMBLE data. Required attribution is shown in the app footer and in the README.

**Evidence:** `LICENSE`, footer of `src/index.html`, README "Data sources" section.

## 3. Clear ownership

The project is owned and maintained by the OpenAlmaty Air team. The copyright holder is named in `LICENSE`, and the repository is publicly hosted at <https://github.com/Aliaskar01/OpenAlmaty-Air>. Data from third parties remains owned by its providers and is credited as above.

**Evidence:** `LICENSE`, repository page, README "Team" section.

## 4. Platform independence

- **Done:** no proprietary libraries or paid services. The app is static HTML, CSS, and JavaScript and can be hosted on any web server or GitHub Pages. All build tooling is open source.
- **Risk:** the app currently relies on one external data provider (Open-Meteo). Open-Meteo itself is open source and can be self-hosted.
- **Mitigation:** all API calls are isolated in `src/js/api.js`, so the data source can be replaced without touching the rest of the app. The architecture is described in `docs/ARCHITECTURE.md`.
- **Planned:** document a second data-source adapter (see [ROADMAP](ROADMAP.md)).

**Evidence:** `src/js/api.js`, `docs/ARCHITECTURE.md`.

## 5. Documentation

| Document | Purpose |
|---|---|
| [README.md](../README.md) | Overview, quick start, data sources, license |
| [docs/USER_GUIDE.md](USER_GUIDE.md) | How to use the tool |
| [docs/ARCHITECTURE.md](ARCHITECTURE.md) | How the code and data fit together |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | How to contribute code, cities, and translations |
| [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) | Community standards |
| [docs/ROADMAP.md](ROADMAP.md) | Milestones and planned work |

## 6. Mechanism for extracting data

- City list (`data/cities.json`) and translations (`data/i18n/*.json`) are open, machine-readable JSON in the repository.
- The app uses no database and stores no user data, so there is nothing to lock in.
- **Planned:** an in-app "Download current reading (JSON/CSV)" button so users can export what they see.

**Evidence:** `data/` folder; export button tracked in the roadmap.

## 7. Adherence to privacy and applicable laws

- No accounts, cookies, advertising, trackers, or analytics.
- No personal data is collected, stored, or transmitted. Users choose a city from a list, so their location is never requested.
- The only network request goes to the public air-quality API and carries only the coordinates of the chosen city.
- Consequently no personal-data processing takes place that would require consent or a data-protection process.

**Evidence:** README "Privacy" section, `src/js/api.js`.

## 8. Adherence to standards and best practices

- Semantic HTML, keyboard navigation, labelled controls, and sufficient color contrast (not relying on color alone).
- Internationalization through separate translation files (EN / RU / KK).
- US AQI category bands used for the verdicts, so results match a recognized standard.
- Automated checks on every pull request (GitHub Actions) and automated dependency updates (Dependabot).
- Pull-request workflow with peer review, issue and PR templates, and Conventional Commit messages.

**Evidence:** `.github/workflows/ci.yml`, `.github/dependabot.yml`, `CONTRIBUTING.md`.

## 9. Do no harm by design

- **Not medical advice.** The app states clearly that it gives general guidance, not a diagnosis or treatment recommendation.
- **Model data, not sensor data.** The numbers come from a ~11 km atmospheric model and may differ from street-level conditions. This is stated in the interface and the user guide.
- **Safe failure.** If data cannot be loaded, the app shows a clear message instead of a misleading "safe" verdict.
- **Pointers to official sources.** Users are directed to national and local authorities for official air-quality information.
- **Inappropriate content and harassment:** the app has no user-generated content or social features, so these risks do not arise. Community spaces (issues, PRs) are governed by the Code of Conduct.

**Evidence:** UI disclaimer in `src/index.html`, README, `docs/USER_GUIDE.md`.

---

*Last reviewed: December 2026. Update the status table above whenever a planned item ships.*
