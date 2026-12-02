# OpenAlmaty Air

**Open air-quality data and a plain-language school recommendation for five cities in Kazakhstan.** Available in English, Russian and Kazakh.

![OpenAlmaty Air in English: Almaty is selected, the US AQI is 115 (Unhealthy for sensitive groups), and the school card says to reduce prolonged or intense outdoor activities. The data was recent (24 minutes old) when the screenshot was taken.](docs/screenshots/desktop-en-almaty.png)

*Real screenshot, taken on 2 December 2026 from the local app. Almaty, model AQI 115, PM2.5 27.4 µg/m³, model time 10:00 Kazakhstan time, data age 24 minutes, status "Recent data". Values change every hour.*

## The problem

In winter, many Kazakhstan cities have smog. Cold weather, heating and traffic put fine particles (PM2.5) in the air. Children can be more sensitive to polluted air. Teachers must decide every day whether break time or PE can be outdoors. Most air-quality tools show a number but do not say what a school should do.

## Who it is for

- Teachers and PE teachers in Almaty and other Kazakhstan cities.
- School administrators who plan outdoor activities.
- Parents and students who want to understand the air quality.

## How a teacher uses it

1. Open the website before break time or PE.
2. Choose your city (Almaty is the default).
3. Read the AQI number and its colour category.
4. Read the **For your school** card. It gives one short action, for example "Reduce prolonged or intense outdoor activities".
5. Check **Data freshness**. If the data is recent, follow the advice. If it says "Outdated data", the site does not give normal guidance. Check official local information instead.

The site is information only. It is not medical advice and not an official school closure decision.

See the [user guide](docs/USER-GUIDE.md) for a step-by-step walkthrough.

## Model AQI vs station data

The site uses two kinds of data. They are different and are never mixed up:

| | Open-Meteo / CAMS (model AQI) | OpenAQ (station data) |
| --- | --- | --- |
| What it is | A computer model estimate on a grid of about 45 km | Real measurements from air-quality stations |
| Always available? | Yes, when the service is reachable | Only when a suitable station is near the city and an API key is configured |
| What the site shows | The **US AQI** and the school recommendation | The **PM2.5 value** in µg/m³ (when a fresh station reading exists) |
| Limit | Not a reading at your school | A single PM2.5 reading is never converted to an AQI |

The **school recommendation always uses the model AQI**. If a station reading is available, it is shown as the PM2.5 value with its own source and time. In the committed snapshot, no OpenAQ station data is available yet (no API key was configured), so the site uses the model.

**The recommendation depends on fresh model data.** Guidance expires after 3 hours. If the model data is older, missing or invalid, the site says guidance is unavailable and does not claim the air is clean. The 3-hour rule is a project safeguard, not an official health standard.

## Run locally

Requirements: Node.js 22 or newer. There is nothing to install (no dependencies).

```sh
git clone https://github.com/Aliaskar01/OpenAlmaty-Air.git
cd OpenAlmaty-Air
npm start
```

Open <http://127.0.0.1:4173/OpenAlmaty-Air/> in your browser. Do not open `index.html` as a file: the app needs HTTP. Stop the server with Ctrl+C.

Other commands (all from `package.json`):

```sh
npm test            # 41 automated tests
npm run lint        # syntax and style checks
npm run build       # creates dist/ for deployment
npm run data:update # refreshes data/air-quality.json (OpenAQ only with a key)
```

Setup and deployment details are in [docs/SETUP.md](docs/SETUP.md).

## Documents

| Document | What is inside |
| --- | --- |
| [User guide](docs/USER-GUIDE.md) | How to use the website |
| [Report materials](docs/REPORT-MATERIALS.md) | Competitors, SWOT, positioning, SDGs, DPG, UX checks |
| [AI disclosure](docs/AI-DISCLOSURE.md) | How AI tools helped and what was verified |
| [Setup](docs/SETUP.md) | Running, building, GitHub Pages, OpenAQ key |
| [Architecture](docs/ARCHITECTURE.md) | System design and data flow |
| [Sources](docs/SOURCES.md) | Data sources and references |
| [Technical AI usage](docs/TECHNICAL-AI-USAGE.md) | AI help on the technical work |
| [Verification](docs/VERIFICATION.md) | Technical test record |
| [Defence notes](docs/DEFENCE.md) | Questions and answers for the defence |
| [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Licence](LICENCE.md) | Community files |

## Team

| Member | Role |
| --- | --- |
| Aliaskar | Prototype and development |
| Ardak | Open-source governance and contribution guidelines |
| Adilbek | Documentation, UX, competitor research, and pitch deck |

## Data and licence

Environmental data comes from [Open-Meteo](https://open-meteo.com/en/docs/air-quality-api) (CC BY 4.0, CAMS model) and [OpenAQ](https://openaq.org/) (station data keeps its original licence). The code is under the MIT licence; see [LICENCE.md](LICENCE.md).
