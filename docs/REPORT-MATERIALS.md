# Report materials (Member C: Adilbek)

Short inputs for the final report and defence. Written on 2 December 2026. Competitor facts come from the official pages linked below; where something could not be confirmed, it says so.

## 1. Competitor comparison

| | OpenAlmaty Air | AirKZ | IQAir (AirVisual) |
| --- | --- | --- | --- |
| Owner | Student project | Kazhydromet, Kazakhstan's national hydrometeorological service | IQAir, a private company |
| Type | Free, open-source website | Mobile app (iOS and Android) | Website and mobile app |
| Data | Open-Meteo / CAMS model; OpenAQ stations when available | Official environmental monitoring posts: 70 localities and 170 posts (Feb 2025 update) | Government stations plus IQAir sensors; free contributor programme for community monitors |
| Languages | English, Russian, Kazakh | Not checked | Not checked |
| School advice | Yes: one action per AQI category | Not found in the sources reviewed | Not found in the sources reviewed |
| Open code | Yes (MIT) | No public code found | No |
| Account or tracking | None; stores only city and language | Not checked | Not checked |

Official sources:

- AirKZ: [Kazhydromet news, new functions (post 2929)](https://kazhydromet.kz/en/post/2929), [updated app (post 2582)](https://kazhydromet.kz/en/post/2582), [app update notice (post 3143)](https://kazhydromet.kz/en/post/3143), [App Store listing](https://apps.apple.com/bw/app/airkz/id1500250250).
- IQAir: [AirVisual app page](https://www.iqair.com/au/air-quality-monitors/air-quality-app), [community monitoring](https://www.iqair.com/mx-en/air-quality-community), [App Store listing](https://apps.apple.com/app/iqair-airvisual-air-quality/id1048912974).

Limits of this comparison: I did not install or test AirKZ or IQAir. I did not confirm whether IQAir shows Almaty stations, or the languages, privacy rules and any school guidance of either product. Check these before claiming a gap in the final report. "airkaz.org" appears on some third-party station lists, but I could not confirm it is the Kazhydromet app's website, so it is not used as a source.

## 2. Positioning for Almaty schools

**For teachers and PE teachers in Almaty who must decide about outdoor activity, OpenAlmaty Air is a free, three-language page that turns the air-quality index into one clear school action.** Unlike general air-quality apps, it focuses on the school decision, always shows where the data comes from and how old it is, and stops giving advice when data is stale. It does not replace official monitoring such as AirKZ; it complements it.

## 3. SWOT

| Strengths | Weaknesses |
| --- | --- |
| One clear school action per AQI category, based on AirNow school guidance | AQI is a model estimate on a ~45 km grid, not a reading at the school |
| English, Russian and Kazakh | No OpenAQ station data yet (no API key configured) |
| Shows data source, time and freshness; no guidance on stale data | Russian and Kazakh text not yet reviewed by native speakers |
| Open source, no account, no tracking, no backend | Five cities only; no forecast or alerts |
| Works on phones and needs no installation | 3-hour freshness rule is a project safeguard, not an official standard |

| Opportunities | Threats |
| --- | --- |
| Add real station data with an OpenAQ key | Official apps (AirKZ) have more trusted ground stations |
| Pilot with a few Almaty schools and collect teacher feedback | Free data services can change terms, limits or availability |
| Add more cities and languages through open contributions | Users may read model data as exact and take health decisions from it |
| Partner with local education or health bodies for approved wording | Scheduled data updates can be delayed or disabled by GitHub |

## 4. Sustainable Development Goals

| SDG | Link to the project |
| --- | --- |
| **3: Good health and well-being** | Helps schools reduce children's exposure to polluted air during PE and breaks |
| **11: Sustainable cities and communities** | Makes city air-quality data understandable for the school community |
| **13: Climate action** | Builds awareness of air pollution; the project does not itself cut emissions |

These links are the project's aim, not measured results. No impact has been measured.

## 5. Digital Public Goods (DPG) overview

The [DPG Standard](https://digitalpublicgoods.net/standard/) has nine indicators: relevance to the SDGs, open licensing, clear ownership, platform independence, documentation, mechanism for extracting data, adherence to privacy and applicable laws, adherence to standards and best practices, and "do no harm by design". Quick self-view, not a formal assessment:

| Indicator | Status |
| --- | --- |
| SDG relevance | Described above |
| Open licence | MIT licence is in the repository ([LICENCE.md](../LICENCE.md)) |
| Clear ownership | GitHub repository under Aliaskar01; formal ownership statement not checked |
| Platform independence | Static site and open data; depends on free public APIs (Open-Meteo, optionally OpenAQ) |
| Documentation | README, setup, architecture, user guide |
| Data extraction | Published JSON snapshot in `data/air-quality.json` |
| Privacy | No accounts or analytics; city and language stored on the device only |
| Standards and best practices | Tests, lint, CI; no formal accessibility audit |
| Do no harm | Disclaimer shown; no advice on stale data; native-speaker and expert review still needed |

The full DPG checklist belongs to Ardak and is not done here.

## 6. UX checks (what I actually did)

Environment: macOS, Google Chrome (headless), the app served locally by `npm start`, live Open-Meteo data. I did not use a real phone, Safari, Firefox or a screen reader.

| Area | What I did | Result |
| --- | --- | --- |
| Readability | Looked at a 1280 px screenshot of the English page | Large AQI number, clear category and school card; body text is easy to read |
| Contrast | Calculated WCAG contrast from the colours in `css/styles.css` | Main text on background 13.0:1; muted text 5.5–5.9:1; teal link and white-on-teal button 5.6:1; focus ring 6.2:1. All above the 4.5:1 minimum. Category colours (e.g. yellow bar) were not measured; the category is also given in text and a symbol |
| Keyboard | Read `index.html` and CSS | The "Skip to dashboard" link is the first element; a 3 px visible focus outline is defined; buttons are at least 44 px high. I did not press Tab in a browser myself. The earlier technical record ([VERIFICATION.md](VERIFICATION.md)) reports a browser test of the skip link |
| Mobile | Rendered the page in a 390 px and a 320 px wide frame | No horizontal overflow; header, city menu and Refresh button stack correctly. Captured while data was still loading, so the loaded state at these widths was not seen by me. The technical record reports tests at 320, 390, 768 and 1440 px in three languages |
| Not done | Screen reader test, user test with teachers, formal WCAG audit, Safari/Firefox | Not verified |

Screenshot used in the README: `docs/screenshots/desktop-en-almaty.png`.

## 7. Pitch deck links and screenshots

The English presentation already exists and was not changed. Verified items for it:

- Screenshot: `docs/screenshots/desktop-en-almaty.png` (real, 2 Dec 2026, Almaty, AQI 115).
- Repository: <https://github.com/Aliaskar01/OpenAlmaty-Air>.
- Data sources: [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api), [OpenAQ](https://openaq.org/), [AirNow school guidance (PDF)](https://www.airnow.gov/sites/default/files/2018-09/air-quality-and-outdoor-activity-guidance-2014.pdf).
- Competitor links: see section 1.

## 8. SIS mapping: missing course materials

I do not have the course documents needed for SIS mapping. Please provide:

- the SIS assignment brief or template,
- the list of learning outcomes or criteria to map to,
- the marking rubric, and
- any required report format or word limit.

Until then, no SIS mapping is claimed.

## 9. Status of Ardak's governance work (checked 2 December 2026)

Checked with the public GitHub API and `git fetch`:

- **Licence, Code of Conduct, Contributing:** merged into `feature/member-a-mvp` through PR #1.
- **Dependabot:** `.github/dependabot.yml` is in **open PR #2** (branch `ci/github-actions`). Not merged yet.
- **Issue and PR templates:** not found in the repository.
- **Possible mismatch for Ardak:** CONTRIBUTING.md mentions `npm install`, ESLint, a `src/` folder, `data/cities.json` and `data/i18n/`. The current repository has none of these (it uses `js/`, `js/cities.js`, `js/translations.js` and `npm run lint` with its own script). The Dependabot file also targets "ESLint", which is not a dependency. I did not change these files.
