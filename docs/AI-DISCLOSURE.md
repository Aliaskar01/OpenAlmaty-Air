# AI use disclosure

Date: 2 December 2026. This summarises AI help on the project. The technical details are in [TECHNICAL-AI-USAGE.md](TECHNICAL-AI-USAGE.md).

## Tools

- **OpenAI Codex**: used for the technical implementation (Member A's work), as recorded in TECHNICAL-AI-USAGE.md.
- **Claude Code**: used for the documentation work of Member C (Adilbek) described below.

## Help with code and tests (from the technical report)

Codex generated the HTML, CSS, JavaScript modules, translations, data and build scripts, tests and GitHub Actions workflows. It ran the automated tests (41 passed), lint and build, and browser checks. The technical report states that the student's own review of the code has not been recorded. The code should not be presented as handwritten.

## Help with documentation (from the technical report)

Codex wrote the architecture, setup, sources, handoff, verification and defence documents.

## Help with documentation, UX and presentation material (this task)

Claude Code helped with the README, user guide, report materials (competitors, SWOT, positioning, SDGs, DPG overview, UX checks) and this disclosure. It did not edit the English presentation; it only prepared checked links and a screenshot for it. The competitor information was gathered with web search and should be re-checked by the team before it is quoted.

## What was checked in this task

- `npm test`: 41 passed. `npm run lint`: passed (14 files). `npm run build`: succeeded.
- `npm start` served the site at http://127.0.0.1:4173/OpenAlmaty-Air/ (HTTP 200); live Open-Meteo data loaded in Chrome.
- The screenshot was taken from that running site, and I looked at it.
- Contrast ratios were calculated from the CSS colours. Mobile layout at 320 and 390 px was looked at in a screenshot.
- The status of Ardak's files and PRs was checked with git and the public GitHub API.

## Not checked

- No Safari, Firefox, real phone, screen reader or user test.
- Russian and Kazakh wording has not been reviewed by native speakers.
- School advice has not been reviewed by a health or education expert.
- Competitor details (features, languages, privacy) were not tested in the products themselves.
- OpenAQ station data and GitHub Actions runs were not checked.

Team members must read and verify these materials and record their own review before submission.
