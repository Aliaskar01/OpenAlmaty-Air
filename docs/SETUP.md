# Setup and deployment

## Run locally

Install Node.js 24 LTS with npm (Node 22+ supports the application). From the **OpenAlmaty-Air** directory:

```sh
npm start
```

Open http://127.0.0.1:4173/OpenAlmaty-Air/ . The preview also serves `/`. Use HTTP rather than opening index.html as a file: ES modules and fetch need an origin. Stop with Ctrl+C. This server is development tooling, not a production backend.

No npm install is needed: the project has no package dependencies. If PowerShell blocks npm.ps1, use `npm.cmd` for the same commands; do not loosen machine execution policy.

```sh
npm test
npm run lint
npm run build
node scripts/serve.mjs --dist
```

`npm run build` creates `dist/` using an explicit allowlist. Deploy only that directory. The source repository stays readable and buildless; the build step simply packages files and adds the GitHub repository link when `GITHUB_REPOSITORY=owner/repository` is provided by Actions. Without a known project remote, the source-code link stays hidden.

## API access and public data

The browser needs **no key**. It reads the committed snapshot and queries the public Open-Meteo endpoint. Refresh the snapshot locally without OpenAQ:

```sh
npm run data:update
```

For production OpenAQ:

1. Create your own OpenAQ account and obtain a key using the [OpenAQ API key instructions](https://docs.openaq.org/using-the-api/api-key).
2. In the correct project repository, open **Settings → Secrets and variables → Actions → New repository secret**.
3. Name the secret **OPENAQ_API_KEY** and put the key in its value field. Never put it in a repository variable, frontend config, issue, commit, screenshot or browser storage.
4. Run **Actions → Update air quality snapshot → Run workflow** on the approved default branch.
5. Inspect the workflow result and the website station detail panel. If no eligible fresh station exists, model fallback is expected; a valid key does not guarantee coverage.

The secret is scoped to the snapshot step. CI does not use it, and pull requests cannot deploy with it. Do not print environment variables or enable verbose HTTP-header logging. Rotate a key through OpenAQ if it is exposed.

The JSON contains environmental records, provenance, licence metadata and nonsecret status codes. Source timestamps are preserved across failures. There is no demo dataset on the public page; fixtures under `tests/` are synthetic and excluded from `dist/`.

## GitHub repository and review

The surrounding workspace was an unrelated dirty coursework repository. This project was created as an independent nested Git repository. Do not run `git add .` from the outer workspace to publish it. Work from this project directory.

No project remote was supplied. Add the **team's actual repository** as `origin`; do not reuse the unrelated coursework remote. If a team repository already exists, fetch it and integrate these feature commits in a separate branch while preserving its README, licence and governance files. Do not overwrite the team's default branch with a new unrelated root history.

For a new, empty team repository, push the current feature branch and let the team establish its baseline/default branch through its normal review process. For an existing repository, create a feature branch from its default branch and cherry-pick or copy the implementation. Suggested review units are in HANDOFF.md. Local branches are stacked, not fabricated independent histories.

## Enable GitHub Pages

1. Ensure these files are at the root of the target project repository. If placing them in a monorepo, adapt workflow working directories and artifact paths first.
2. Enable GitHub Actions. Set a reviewed default branch (normally `main`). Workflows detect its actual name; a feature-branch push runs CI but does not publish Pages.
3. Configure branch protection/rulesets: require pull requests and the CI `checks` job. Do not permit unreviewed changes to workflows or source. Ask teammates to review genuinely.
4. In **Settings → Pages → Build and deployment**, choose **GitHub Actions**.
5. Configure the **github-pages** environment to allow deployment from the default branch. If the team requires human deployment approval, add required reviewers there.
6. Optionally add the OpenAQ secret above. The site is functional without it.
7. Merge only after team review, or manually run **Deploy GitHub Pages** on the approved default branch. Follow the returned environment URL, normally `https://OWNER.github.io/REPOSITORY/`.

Pages workflows test, lint, fetch environmental data, build `dist/`, upload it, and deploy it. Source workflows have read-only repository access. Deployment requires only `pages: write` and `id-token: write`. No automated write to the Git default branch occurs.

The hourly schedule is `23 * * * *` in UTC: minute 23 of each hour (also minute 23 in Kazakhstan, UTC+5). Scheduled workflows run from the default branch, can be delayed, and may be disabled by GitHub during repository inactivity. Re-enable them in Actions if needed. The refresh button only re-reads the published station snapshot and queries the public model endpoint; it cannot directly refresh OpenAQ.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Page has no current values | Allow Open-Meteo connections; check network and timestamps; use Refresh |
| No station with a valid key | Coverage within 25 km, stationary PM2.5 sensors, supported units, redistribution licence and freshness |
| AQI unavailable but PM2.5 present | A single station reading does not establish an AQI; model index may be missing |
| Cached/stale label | Original timestamp is retained; recommendations expire after 3 hours |
| Pages job skipped | It must run on the repository's default branch |
| Pages permission error | Check Pages source, Actions permissions and github-pages environment rules |
| Assets missing under repository URL | Deploy the contents of dist, keep relative paths and test the subpath preview |
| Node/npm not found | Install Node LTS and reopen the terminal; this environment used a portable runtime |

## Team-owned files

Member B supplies MIT LICENSE, CONTRIBUTING.md, CODE_OF_CONDUCT.md, Dependabot, issue/PR templates, governance and the DPG checklist. Member C supplies the final README, SWOT, competitor analysis, UX review, report, pitch deck, final screenshots and final AI disclosure. Those files were intentionally not created or overwritten. Technical documentation here is Member A's input to their work.
