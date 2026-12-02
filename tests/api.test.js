import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchJson, parseModel, parseSnapshot, loadAirQuality, modelUrl } from '../js/api.js';
import { cities } from '../js/cities.js';
import { adviceFor } from '../js/aqi.js';

const now = Date.parse('2026-12-02T07:00:00Z');
const city = cities[0];
const payload = () => ({ current_units: { time: 'unixtime', pm2_5: 'μg/m³', us_aqi: 'USAQI' }, current: { time: now / 1000, pm2_5: 12.3, us_aqi: 63 } });
const response = (data) => ({ ok: true, json: async () => data });
const snapshot = (records = []) => ({ schemaVersion: 1, records });
const station = () => ({ cityId: city.id, source: 'openaq', kind: 'observation', stationId: 1, sensorId: 2,
  stationName: 'Synthetic test station', attribution: 'Test fixture only', licenses: [{ name: 'Test' }],
  pm25: 16, unit: 'µg/m³', timestamp: new Date(now).toISOString(), aqi: 25 });

test('model request uses UTC epoch time, documented fields and explicit global domain', () => {
  const url = new URL(modelUrl(city));
  assert.equal(url.searchParams.get('current'), 'pm2_5,us_aqi');
  assert.equal(url.searchParams.get('domains'), 'cams_global');
  assert.equal(url.searchParams.get('timeformat'), 'unixtime');
  assert.equal(url.searchParams.get('latitude'), String(city.latitude));
});
test('valid model data retains attribution and provider AQI', () => {
  const record = parseModel(payload(), city.id, now);
  assert.equal(record.aqi, 63);
  assert.equal(record.pm25, 12.3);
  assert.equal(record.timestamp, new Date(now).toISOString());
});
test('model rejects invalid units, time and missing PM; missing AQI remains unavailable', () => {
  for (const change of [null, -1, '15', NaN]) {
    const data = payload(); data.current.pm2_5 = change;
    assert.throws(() => parseModel(data, city.id, now), /invalidData/);
  }
  const wrongUnit = payload(); wrongUnit.current_units.pm2_5 = 'mg/m³';
  assert.throws(() => parseModel(wrongUnit, city.id, now), /invalidData/);
  const future = payload(); future.current.time += 3600;
  assert.throws(() => parseModel(future, city.id, now), /invalidData/);
  const noAqi = payload(); noAqi.current.us_aqi = null;
  assert.equal(parseModel(noAqi, city.id, now).aqi, null);
  const wrongAqiUnit = payload(); wrongAqiUnit.current_units.us_aqi = 'European AQI';
  assert.equal(parseModel(wrongAqiUnit, city.id, now).aqi, null);
});
test('snapshot rejects wrong schema, city, time, units and simulated sources', () => {
  assert.throws(() => parseSnapshot({}, city.id, now), /invalidData/);
  for (const change of [{ cityId: 'astana' }, { source: 'demo' }, { unit: 'ppm' }, { timestamp: 'bad' }, { pm25: null }]) {
    assert.deepEqual(parseSnapshot(snapshot([{ ...station(), ...change }]), city.id, now), []);
  }
  assert.equal(parseSnapshot(snapshot([station()]), city.id, now)[0].aqi, null);
});
test('HTTP errors, rate limits, malformed JSON and network failures are classified', async () => {
  for (const [status, code] of [[429, 'rateLimit'], [503, 'http'], [401, 'http']]) await assert.rejects(fetchJson('x', {
    fetchImpl: async () => ({ ok: false, status }),
  }), { code });
  await assert.rejects(fetchJson('x', { fetchImpl: async () => { throw new Error('network'); } }), { code: 'network' });
  await assert.rejects(fetchJson('x', { fetchImpl: async () => ({ ok: true, json: async () => { throw new SyntaxError(); } }) }), { code: 'invalidData' });
});
test('timeout and caller cancellation abort pending requests', async () => {
  const hanging = async (_url, { signal }) => new Promise((_resolve, reject) => {
    if (signal.aborted) reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
  });
  await assert.rejects(fetchJson('x', { fetchImpl: hanging, timeoutMs: 5 }), { code: 'timeout' });
  const controller = new AbortController();
  const pending = fetchJson('x', { fetchImpl: hanging, signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
});
test('without an OpenAQ snapshot, live model keeps the dashboard functional', async () => {
  const result = await loadAirQuality(city, { now, fetchImpl: async (url) => {
    if (String(url).endsWith('.json')) throw new Error('no snapshot');
    return response(payload());
  } });
  assert.equal(result.measurement.source, 'open-meteo');
  assert.equal(result.model.aqi, 63);
  assert.equal(result.cached, false);
});
test('recent station PM is primary and model AQI remains separately sourced', async () => {
  const result = await loadAirQuality(city, { now, fetchImpl: async (url) => response(String(url).endsWith('.json') ? snapshot([station()]) : payload()) });
  assert.equal(result.measurement.source, 'openaq');
  assert.equal(result.measurement.aqi, null);
  assert.equal(result.model.source, 'open-meteo');
});
test('stale station yields to fresh model and never changes timestamps', async () => {
  const old = { ...station(), timestamp: new Date(now - 86400000).toISOString() };
  const result = await loadAirQuality(city, { now, fetchImpl: async (url) => response(String(url).endsWith('.json') ? snapshot([old]) : payload()) });
  assert.equal(result.measurement.source, 'open-meteo');
  assert.equal(result.observation.timestamp, old.timestamp);
});
test('network failure uses cached model but stale cached data cannot produce advice', async () => {
  const model = parseModel(payload(), city.id, now);
  model.timestamp = new Date(now - 86400000).toISOString();
  const result = await loadAirQuality(city, { now, fetchImpl: async (url) => {
    if (String(url).endsWith('.json')) return response(snapshot([model]));
    throw new Error('offline');
  } });
  assert.equal(result.cached, true);
  assert.equal(result.error, 'network');
  assert.equal(adviceFor(result.model, now), 'unknown');
  assert.equal(result.model.timestamp, model.timestamp);
});
test('both providers failing produces an honest unavailable result', async () => {
  const result = await loadAirQuality(city, { now, fetchImpl: async () => { throw new Error(); } });
  assert.equal(result.measurement, null);
  assert.equal(result.model, null);
  assert.equal(adviceFor(result.model, now), 'unknown');
});
test('memory cache is scoped to city and cancelled loads do not return results', async () => {
  const model = parseModel(payload(), 'astana', now);
  const result = await loadAirQuality(city, { now, previous: { model }, fetchImpl: async () => { throw new Error(); } });
  assert.equal(result.model, null);
  const controller = new AbortController(); controller.abort();
  await assert.rejects(loadAirQuality(city, { now, signal: controller.signal, fetchImpl: async () => response(payload()) }), { name: 'AbortError' });
});
