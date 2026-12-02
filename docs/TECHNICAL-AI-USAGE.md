# Technical AI assistance record

Date: 2026-12-02. Scope: Member A's technical work only.

## Tool used

OpenAI Codex assisted in this development session using local file/command tools, official web documentation, Node.js tooling and Playwright CLI. No other student or team member was impersonated. Git uses the identity already configured in the user's environment; those commit authorship fields do not establish that code was manually written by a student.

## Actual assistance

- Read the supplied project brief and inspected the surrounding Git repository, status, branch and remote.
- Found unrelated coursework changes and created an independent OpenAlmaty-Air directory/repository rather than modifying those files.
- Consulted official OpenAQ, Open-Meteo, AirNow and GitHub documentation; checked city coordinates against a live geocoder and rejected the Oskemen airport match.
- Generated the HTML, CSS, local SVG, JavaScript modules, multilingual dictionaries, snapshot/build/dev/lint scripts, tests and Actions workflows.
- Generated architecture/setup/provenance/handoff/verification/defence documentation, including a Mermaid diagram and fifteen defence questions.
- Obtained genuine Open-Meteo model values for five cities. No OpenAQ key was supplied or invented.
- Executed automated tests, syntax/style checks, a local build and browser QA. Fixed a narrow-screen overflow discovered in the Russian interface, then rechecked all languages at four viewport widths.
- Created real local feature commits for the generated work. No pull requests, reviews, merges, remote pushes or deployments were fabricated.

## Verification performed by the assistant

`npm test` passed 41 tests using Node's built-in runner. `npm run lint` passed checks on 14 JavaScript files. `npm run build` produced a static artifact. Three workflow YAML files parsed successfully. See VERIFICATION.md for exact scope and browser results.

Playwright exercised real model data for all five cities, language/city preference persistence, rapid city switching, error states and keyboard navigation. Synthetic request mocks were used only in isolated tests to reproduce 429, missing/stale data and race conditions. They were not written to the public snapshot or presented as actual conditions.

The assistant visually inspected desktop, tablet and mobile captures. Full-page capture in this environment produced repeated viewport tiles; final supplied screenshots use viewport captures instead. QA images are input to Member C, not a claim that Member C's final pitch screenshots or UX review are complete.

## Limitations and required human verification

- The student has not been observed reviewing or testing the implementation. No such review is claimed.
- Native Russian and Kazakh speakers should review meaning and tone, especially school-health guidance. Translation-key completeness does not establish linguistic accuracy.
- A qualified local stakeholder should assess school guidance, source disagreements and the project-specific three-hour expiry policy.
- An authorised maintainer must configure the real repository, Pages, branch/environment protections and optional OpenAQ secret; then verify actual Actions runs and station availability.
- Member B owns the MIT licence, data-licence/DPG review and governance materials. Member C owns the final README, report, pitch and final AI disclosure.
- Browser QA used Chromium on this Windows environment. No Safari/Firefox/device-farm testing, formal WCAG audit, screen-reader user study or medical validation is claimed.

## Student preparation

Before presenting, read ARCHITECTURE.md and DEFENCE.md, run the application and tests yourself, explain why instantaneous PM2.5 is not converted to a daily AQI, and follow the two data sources from request to UI. Record your own review and any changes honestly in the team's final disclosure. Do not claim this AI-assisted implementation was entirely handwritten.
