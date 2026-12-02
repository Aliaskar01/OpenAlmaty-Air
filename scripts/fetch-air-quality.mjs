import { readFile, writeFile, rename } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { cities } from '../js/cities.js';
import { fetchJson, modelUrl, parseModel, validateRecord, DataError } from '../js/api.js';
import { freshness, validPm, timestampMs } from '../js/aqi.js';

const API = 'https://api.openaq.org/v3';
const clean = (value) => typeof value === 'string' ? value.slice(0, 500) : '';
const safeUrl = (value) => typeof value === 'string' && /^https:\/\//.test(value) ? value : '';
const isPmSensor = (sensor) => sensor?.parameter?.name === 'pm25'
  && ['µg/m³', 'μg/m³', 'ug/m3'].includes(sensor.parameter.units) && Number.isInteger(sensor.id);

export function parseObservation(location, latest, cityId, licenses, now = Date.now()) {
  if (!Number.isInteger(location?.id) || !licenses.length || !Array.isArray(latest?.results)) return null;
  const sensorIds = new Set((location.sensors ?? []).filter(isPmSensor).map((sensor) => sensor.id));
  const rows = latest.results.filter((row) => sensorIds.has(row.sensorsId) && row.locationsId === location.id
    && validPm(row.value) && freshness(row.datetime?.utc, now) !== 'invalid')
    .sort((a, b) => timestampMs(b.datetime.utc) - timestampMs(a.datetime.utc));
  const row = rows[0];
  if (!row) return null;
  const date = row.datetime.utc.slice(0, 10);
  const activeLicenses = licenses.filter((license) => (!license.dateFrom || license.dateFrom <= date)
    && (!license.dateTo || license.dateTo >= date));
  if (!activeLicenses.length) return null;
  return { cityId, source: 'openaq', kind: 'observation', stationId: location.id, sensorId: row.sensorsId,
    stationName: clean(location.name) || String(location.id), pm25: row.value, unit: 'µg/m³', aqi: null,
    methodology: null, timestamp: new Date(row.datetime.utc).toISOString(),
    attribution: [clean(location.owner?.name), clean(location.provider?.name), 'OpenAQ'].filter(Boolean).join(' / '),
    licenses: activeLicenses, sourceUrl: `https://explore.openaq.org/locations/${location.id}` };
}

export async function fetchObservation(city, { apiKey, fetchImpl = fetch, now = Date.now(), licenseCache = new Map() } = {}) {
  if (!apiKey) return null;
  const request = (path) => fetchJson(`${API}${path}`, { fetchImpl, headers: { 'X-API-Key': apiKey } });
  const query = new URLSearchParams({ coordinates: `${city.latitude},${city.longitude}`, radius: '25000',
    iso: 'KZ', parameters_id: '2', limit: '100', page: '1' });
  const discovery = await request(`/locations?${query}`);
  if (!Array.isArray(discovery?.results)) throw new DataError('invalidData');
  // A bounded discovery keeps free-tier request volume predictable. This is not a city-wide average.
  const locations = discovery.results.filter((location) => Number.isInteger(location.id)
    && location.isMobile === false && location.country?.code === 'KZ' && location.sensors?.some(isPmSensor))
    .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity)).slice(0, 5);
  const candidates = [];
  for (const location of locations) {
    try {
      const licenses = [];
      for (const licenceRef of location.licenses ?? []) {
        if (!Number.isInteger(licenceRef.id)) continue;
        if (!licenseCache.has(licenceRef.id)) {
          const response = await request(`/licenses/${licenceRef.id}`);
          licenseCache.set(licenceRef.id, response.results?.[0] ?? null);
        }
        const license = licenseCache.get(licenceRef.id);
        // Only redistribute data whose API metadata explicitly permits redistribution.
        if (license?.redistributionAllowed !== true || !safeUrl(license.sourceUrl)) continue;
        licenses.push({ id: licenceRef.id, name: clean(license.name), url: safeUrl(license.sourceUrl),
          attribution: clean(licenceRef.attribution?.name), attributionUrl: safeUrl(licenceRef.attribution?.url),
          dateFrom: licenceRef.dateFrom ?? null, dateTo: licenceRef.dateTo ?? null,
          shareAlikeRequired: license.shareAlikeRequired === true, redistributionAllowed: true });
      }
      if (!licenses.length) continue;
      const observation = parseObservation(location, await request(`/locations/${location.id}/latest?limit=100`), city.id, licenses, now);
      if (observation) candidates.push(observation);
    } catch (error) {
      if (error.code === 'rateLimit' || error.code === 'http') throw error;
      // An invalid station does not invalidate the other candidates.
    }
  }
  return candidates.sort((a, b) => timestampMs(b.timestamp) - timestampMs(a.timestamp))[0] ?? null;
}

export async function buildSnapshot({ apiKey, fetchImpl = fetch, now = Date.now(), previous = { records: [] }, cityList = cities } = {}) {
  const records = [];
  const statuses = {};
  const licenseCache = new Map();
  let openAqAvailable = Boolean(apiKey);
  for (const city of cityList) {
    statuses[city.id] = {};
    let observation = null;
    if (openAqAvailable) {
      try {
        observation = await fetchObservation(city, { apiKey, fetchImpl, now, licenseCache });
        statuses[city.id].openaq = observation ? 'available' : 'no-station';
      } catch (error) {
        statuses[city.id].openaq = error.code ?? 'network';
        if (error.code === 'rateLimit' || error.code === 'http') openAqAvailable = false;
      }
    } else statuses[city.id].openaq = apiKey ? 'skipped-after-error' : 'no-key';
    let model = null;
    try {
      model = parseModel(await fetchJson(modelUrl(city), { fetchImpl }), city.id, now);
      statuses[city.id].model = 'available';
    } catch (error) { statuses[city.id].model = error.code ?? 'network'; }
    for (const [source, freshRecord] of [['openaq', observation], ['open-meteo', model]]) {
      const old = (Array.isArray(previous.records) ? previous.records : []).map((r) => validateRecord(r, city.id, now))
        .filter((r) => r?.source === source).sort((a, b) => timestampMs(b.timestamp) - timestampMs(a.timestamp))[0];
      const record = freshRecord && (!old || timestampMs(freshRecord.timestamp) >= timestampMs(old.timestamp)) ? freshRecord : old;
      // Preserve observation/model time: regeneration must never make an old value look fresh.
      if (record) records.push(record);
    }
  }
  return { schemaVersion: 1, generatedAt: new Date(now).toISOString(), records, statuses };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const destination = new URL('../data/air-quality.json', import.meta.url);
  let previous;
  try { previous = JSON.parse(await readFile(destination, 'utf8')); } catch { previous = { records: [] }; }
  const snapshot = await buildSnapshot({ apiKey: process.env.OPENAQ_API_KEY, previous });
  const temporary = new URL('../data/air-quality.json.tmp', import.meta.url);
  await writeFile(temporary, JSON.stringify(snapshot, null, 2) + '\n');
  await rename(temporary, destination);
  // Do not log headers, provider response bodies, environment variables or credentials.
  console.log(`Published ${snapshot.records.length} environmental records for ${cities.length} cities.`);
}
