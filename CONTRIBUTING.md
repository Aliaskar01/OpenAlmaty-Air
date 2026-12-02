# Contributing to OpenAlmaty Air

Thanks for helping people in Kazakhstan and beyond understand the air they breathe. OpenAlmaty Air is a small, static web tool that turns open air-quality data into a plain-language answer: *"Is it safe for outdoor activities today?"*

You do not need to be a developer to contribute. Adding a city or fixing a translation is just as valuable as writing code.

By participating, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

| I want to... | Start here |
|---|---|
| Add my city | [Adding a city](#adding-a-city) |
| Add or fix a translation (EN / RU / KK or a new language) | [Translations](#translations) |
| Report a bug | Open an issue using the **Bug report** template |
| Suggest a feature | Open an issue using the **Feature request** template |
| Improve docs or accessibility | Edit the file and open a pull request |
| Fix code | See [Development setup](#development-setup) and [Pull request workflow](#pull-request-workflow) |

New to open source? Look for issues labeled `good first issue` and `help wanted`. Comment on the issue to say you are working on it, so nobody duplicates the effort.

## Development setup

The app is plain HTML, CSS, and vanilla JavaScript. There is no build step and no backend.

```bash
git clone https://github.com/Aliaskar01/OpenAlmaty-Air.git
cd OpenAlmaty-Air
npm install          # installs dev tools only (ESLint)
npm run lint         # style checks
npm test             # unit tests (Node's built-in test runner)
npx serve src        # preview locally, or open src/index.html in a browser
```

Requirements: a recent Node.js LTS release and Git.

### Project layout

```
src/            the web app (index.html, css/, js/)
data/           cities.json and i18n/ translation files
tests/          unit tests
docs/           architecture, user guide, DPG checklist, roadmap
.github/        CI workflow, Dependabot, issue and PR templates
```

See `docs/ARCHITECTURE.md` for how the pieces fit together.

## Adding a city

1. Open `data/cities.json`.
2. Add an entry following the existing format:

   ```json
   {
     "id": "almaty",
     "name": { "en": "Almaty", "ru": "Алматы", "kk": "Алматы" },
     "latitude": 43.238,
     "longitude": 76.945
   }
   ```
3. Use a lowercase, hyphenated `id` that is unique in the file.
4. Provide the name in every supported language. If you do not know a translation, say so in the PR and a reviewer will help.
5. Coordinates should be in decimal degrees with 3 or more decimals.
6. Run `npm test`, which validates the JSON structure.

## Translations

Translation files live in `data/i18n/` (`en.json`, `ru.json`, `kk.json`).

- Keep the same keys in every file. Only change the values.
- To add a new language, copy `en.json`, translate the values, and add the language code to the language selector. Open a **Translation** issue first if you want help.
- Health advice text should stay clear, calm, and non-alarmist. Do not add medical claims.

## Pull request workflow

1. **Find or create an issue** describing the change. Small fixes can skip this.
2. **Fork** the repository (or create a branch if you are a team member).
3. **Create a branch** from `main`, using a short descriptive name:
   - `feature/<short-name>`, `fix/<short-name>`, `docs/<short-name>`, `chore/<short-name>`, `i18n/<language-code>`
4. **Make focused changes.** One topic per pull request.
5. **Commit** with clear messages (see below).
6. **Run** `npm run lint` and `npm test` locally.
7. **Open a pull request** against `main` and fill in the PR template. Link the issue with `Closes #123`.
8. **Respond to review.** Push follow-up commits to the same branch.
9. **Merge.** A maintainer merges once the checks pass and at least one reviewer who is not the author has approved.

Direct pushes to `main` are not allowed.

### Commit messages

We follow a light version of [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>: <short summary in the imperative>

feat: add city selector
fix: handle missing PM2.5 value from API
docs: explain how to add a translation
test: cover AQI band boundaries
chore: update dependabot config
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`, `i18n`.

### Code review

Reviewers look for: does it work, is it readable, is it accessible, are docs and tests updated, does it keep user privacy intact. Reviews are about the change, never the person. Please be kind and specific, in line with our Code of Conduct.

## Coding guidelines

- Vanilla JavaScript (ES modules). Do not add frameworks or heavy dependencies without discussing it in an issue first.
- Keep functions small and pure where possible. Put air-quality verdict logic in `src/js/verdict.js` so it can be unit tested.
- Never hard-code user-facing text. Add it to the `data/i18n/` files.
- Accessibility is a requirement: semantic HTML, labels for controls, keyboard navigation, sufficient color contrast, and never rely on color alone to convey the verdict.
- ESLint must pass. CI runs it on every pull request.

## Principles we protect

OpenAlmaty Air is designed as a Digital Public Good. Contributions must not break these:

- **No personal data.** No accounts, cookies, trackers, or analytics.
- **Do no harm.** The tool shows model-based estimates, not medical advice. Keep the disclaimer and data-source note visible.
- **Open data and attribution.** Air-quality data comes from Open-Meteo (CAMS ENSEMBLE). The attribution in the footer and README must stay.
- **Platform independence.** Keep the data source behind `src/js/api.js` so it can be swapped.

## Reporting bugs and security issues

For bugs, use the issue template and include your browser, device, the city selected, and what you expected to happen. For anything that could affect user privacy or safety, contact the maintainers privately instead of opening a public issue (see the contact in the [Code of Conduct](CODE_OF_CONDUCT.md)).

## Licensing of contributions

This project is licensed under the [MIT License](LICENSE). By submitting a contribution, you agree that it is provided under the same license.

## Questions?

Open a GitHub issue with the `question` label. No question is too basic.
