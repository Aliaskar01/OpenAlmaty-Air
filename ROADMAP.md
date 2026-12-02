# Roadmap

OpenAlmaty Air is built in small, reviewable steps. Each item below is (or will be) a GitHub Issue attached to a milestone. Progress is tracked on the repository's **Issues** and **Milestones** pages.

**Vision:** anyone in Kazakhstan can open one page and instantly understand whether it is safe to be outside today, in their own language.

## Milestone v0.1 – MVP

Goal: a working, understandable tool that answers the core question for a handful of cities.

- [ ] Project skeleton and folder structure
- [ ] Verdict logic mapping US AQI bands to school-activity advice, with unit tests
- [ ] API client for the Open-Meteo Air Quality API, with loading and error states
- [ ] City selector backed by `data/cities.json`
- [ ] Color-coded verdict UI that does not rely on color alone
- [ ] Language toggle (English, Russian, Kazakh)
- [ ] Health disclaimer and data-source attribution in the footer
- [ ] Open-source foundation: `LICENSE`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`
- [ ] CI workflow and Dependabot configuration
- [ ] README, user guide, architecture overview, DPG checklist
- [ ] Deployment on GitHub Pages

## Milestone v0.2 – Community and quality

Goal: make it easy for newcomers to contribute and make the tool more trustworthy.

- [ ] Issue templates: bug report, feature request, add a city, translation
- [ ] Pull-request template and branch protection on `main`
- [ ] Labels and `good first issue` tasks for newcomers
- [ ] Accessibility audit and fixes (keyboard, screen reader, contrast)
- [ ] Add more Kazakhstani cities through community pull requests
- [ ] Download current reading as JSON/CSV
- [ ] Validation of `cities.json` and translation files in CI (matching keys in every language)
- [ ] Community health review: GitHub Insights and Community Standards page

## Milestone v0.3 – Resilience and reach

Goal: reduce dependence on a single provider and extend usefulness.

- [ ] Second data-source adapter behind `api.js` (platform independence)
- [ ] Short-term forecast view (next hours of the day) for planning outdoor activities
- [ ] Separate guidance for sensitive groups (children, asthma) with reviewed wording
- [ ] Offline-friendly behavior (show the last successful reading with a timestamp)
- [ ] Additional languages through community translation pull requests

## Ideas for later (not committed)

- Printable one-page poster for school entrances
- Embeddable widget for school and municipal websites
- Comparison with local official monitoring stations, where open data is available

## How to influence the roadmap

Open a **Feature request** issue, or comment on an existing one. Items move up when they have clear user value and someone willing to work on them. See [CONTRIBUTING.md](../CONTRIBUTING.md).

## Status

| Milestone | State |
|---|---|
| v0.1 – MVP | In progress |
| v0.2 – Community and quality | Planned |
| v0.3 – Resilience and reach | Planned |

*Last updated: December 2026.*
