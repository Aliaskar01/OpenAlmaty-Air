# References and data provenance

Sources consulted during implementation on 2026-12-02. These are technical references, not a claim of endorsement or official school decision-making authority.

## Air quality and school activity

- [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api): endpoint parameters, units, US AQI methodology, model domains, attribution and resolution.
- [CAMS global atmospheric composition forecasts](https://ads.atmosphere.copernicus.eu/datasets/cams-global-atmospheric-composition-forecasts): global model dataset linked by Open-Meteo.
- [CAMS ENSEMBLE attribution](https://confluence.ecmwf.int/display/CKB/CAMS+European+air+quality+forecasts): acknowledgement link required by Open-Meteo documentation; this application's selected domain is CAMS global, not Europe.
- [AirNow school activity guidance, EPA-456/F-14-003, August 2014](https://www.airnow.gov/sites/default/files/2018-09/air-quality-and-outdoor-activity-guidance-2014.pdf): activity modifications for the first five AQI categories. Wording is adapted, with sensitivity, activity duration and indoor filtration context preserved.
- [AirNow AQI basics](https://www.airnow.gov/aqi/aqi-basics/): six US AQI categories. The hazardous school recommendation is a conservative project adaptation; the school PDF itself stops at very unhealthy.

## OpenAQ

- [Locations API](https://docs.openaq.org/api/operations/locations_get_v3_locations_get): geographical discovery and sensor metadata.
- [Geospatial queries](https://docs.openaq.org/using-the-api/geospatial): WGS84 ordering and 25 km maximum radius.
- [Latest measurements](https://docs.openaq.org/resources/latest): sensor/location joins and observation timestamps.
- [Licences](https://docs.openaq.org/resources/licenses): attribution, redistribution and share-alike metadata.
- [API keys](https://docs.openaq.org/using-the-api/api-key): authentication using the X-API-Key header.

Original provider attribution and licence URLs are carried in each station record and displayed in the UI. OpenAQ is an aggregator, not automatically the original owner. Member B must check data-licence obligations and the software licence separately.

## Verified city centres

The Open-Meteo Geocoding API (GeoNames data) was queried live, with results filtered to country code KZ. The following exact returned values were verified; implementation coordinates are rounded to four decimal places for OpenAQ compatibility. These are city reference points, not station locations.

| City | Latitude | Longitude | GeoNames ID | Query |
| --- | --- | --- | --- | --- |
| Almaty | 43.25249 | 76.91150 | 1526384 | [Almaty](https://geocoding-api.open-meteo.com/v1/search?name=Almaty&count=5&language=en&format=json) |
| Astana | 51.18010 | 71.44598 | 1526273 | [Astana](https://geocoding-api.open-meteo.com/v1/search?name=Astana&count=5&language=en&format=json) |
| Shymkent | 42.30988 | 69.60042 | 1518980 | [Shymkent](https://geocoding-api.open-meteo.com/v1/search?name=Shymkent&count=5&language=en&format=json) |
| Karaganda | 49.80187 | 73.10211 | 609655 | [Karaganda](https://geocoding-api.open-meteo.com/v1/search?name=Karaganda&count=5&language=en&format=json) |
| Ust-Kamenogorsk / Oskemen | 49.97143 | 82.60586 | 1520316 | [Ust-Kamenogorsk](https://geocoding-api.open-meteo.com/v1/search?name=Ust-Kamenogorsk&count=10&language=en&format=json) |

Searching only “Oskemen” returned Oskemen Airport (50.0366, 82.4942). That airport result was not used.

## Deployment

- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages): artifact deployment and minimum job permissions.
- [actions/setup-node](https://github.com/actions/setup-node): Node setup and package-manager-cache control.

No authenticated OpenAQ observations were retrieved during development because no key was provided. The initial public JSON contains genuine Open-Meteo model estimates from the live API, with their original model valid times. It contains no fabricated stations or measurements.
