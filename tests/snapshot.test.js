import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSnapshot, fetchObservation, parseObservation } from '../scripts/fetch-air-quality.mjs';
import { cities } from '../js/cities.js';

// All station IDs and values in this file are synthetic fixtures, never published data.
const now = Date.parse('2026-12-02T07:00:00Z');
const city = cities[0];
const location = { id: 123, name: 'Synthetic station', isMobile: false, country: { code: 'KZ' },
  sensors: [{ id: 456, parameter: { name: 'pm25', units: 'µg/m³' } }],
  licenses: [{ id: 9, attribution: { name: 'Test provider' } }], provider: { name: 'Test provider' } };
const latest = { results: [{ sensorsId: 456, locationsId: 123, value: 21, datetime: { utc: new Date(now).toISOString() } }] };
const licenses = [{ name: 'Synthetic licence', url: 'https://example.org/license', redistributionAllowed: true }];
const ok = (data) => ({ ok: true, json: async () => data });
const model = () => ({ current_units: { time: 'unixtime', pm2_5: 'μg/m³', us_aqi: 'USAQI' }, current: { time: now / 1000, pm2_5: 21, us_aqi: 70 } });

test('OpenAQ joins discovered PM sensors, preserves provenance and never computes AQI', () => {
  const record = parseObservation(location, latest, city.id, licenses, now);
  assert.equal(record.stationId, 123);
  assert.equal(record.sensorId, 456);
  assert.equal(record.aqi, null);
  assert.match(record.attribution, /Test provider/);
  assert.equal(record.pm25, 21);
});
test('mismatched sensors, units, locations, invalid timestamps and expired licences are excluded', () => {
  for (const change of [{ sensorsId: 789 }, { locationsId: 999 }, { value: null }, { value: -1 }, { datetime: { utc: 'bad' } }]) {
    assert.equal(parseObservation(location, { results: [{ ...latest.results[0], ...change }] }, city.id, licenses, now), null);
  }
  assert.equal(parseObservation({ ...location, sensors: [{ id: 456, parameter: { name: 'pm25', units: 'ppm' } }] }, latest, city.id, licenses, now), null);
  assert.equal(parseObservation(location, latest, city.id, [], now), null);
  assert.equal(parseObservation(location, latest, city.id, [{ ...licenses[0], dateTo: '2020-01-01' }], now), null);
});
test('OpenAQ key travels only to OpenAQ headers and never enters JSON', async () => {
  const calls = [];
  const snapshot = await buildSnapshot({ apiKey: 'synthetic-test-secret', now, cityList: [city], fetchImpl: async (url, options) => {
    calls.push({ url: String(url), headers: options.headers });
    if (String(url).includes('open-meteo')) return ok(model());
    if (String(url).includes('/locations?')) return ok({ results: [location] });
    if (String(url).includes('/licenses/')) return ok({ results: [{ name: 'Test licence', redistributionAllowed: true, sourceUrl: 'https://example.org/license' }] });
    return ok(latest);
  } });
  assert.equal(snapshot.records.length, 2);
  assert.ok(!JSON.stringify(snapshot).includes('synthetic-test-secret'));
  for (const call of calls) assert.equal(call.headers['X-API-Key'], call.url.includes('api.openaq.org') ? 'synthetic-test-secret' : undefined);
});
test('no key means no OpenAQ requests; live fallback still creates a public snapshot', async () => {
  const snapshot = await buildSnapshot({ now, cityList: [city], fetchImpl: async (url) => {
    assert.match(String(url), /air-quality-api.open-meteo.com/);
    return ok(model());
  } });
  assert.equal(snapshot.statuses.almaty.openaq, 'no-key');
  assert.equal(snapshot.records[0].source, 'open-meteo');
});
test('missing stations or nonredistributable licences do not manufacture observations', async () => {
  assert.equal(await fetchObservation(city, { apiKey: 'test', now, fetchImpl: async () => ok({ results: [] }) }), null);
  const result = await fetchObservation(city, { apiKey: 'test', now, fetchImpl: async (url) => {
    if (String(url).includes('/locations?')) return ok({ results: [location] });
    assert.match(String(url), /licenses/);
    return ok({ results: [{ redistributionAllowed: false }] });
  } });
  assert.equal(result, null);
});
test('OpenAQ rate limit suppresses later station calls while model fallbacks continue', async () => {
  let stationCalls = 0;
  const snapshot = await buildSnapshot({ apiKey: 'test', now, cityList: cities.slice(0, 2), fetchImpl: async (url) => {
    if (String(url).includes('api.openaq.org')) { stationCalls++; return { ok: false, status: 429 }; }
    return ok(model());
  } });
  assert.equal(stationCalls, 1);
  assert.equal(snapshot.records.length, 2);
  assert.equal(snapshot.statuses.almaty.openaq, 'rateLimit');
  assert.equal(snapshot.statuses.astana.openaq, 'skipped-after-error');
});
test('failed update keeps original observation time rather than rejuvenating cached data', async () => {
  const old = parseObservation(location, latest, city.id, licenses, now);
  old.timestamp = '2026-12-01T07:00:00.000Z';
  const snapshot = await buildSnapshot({ now, previous: { records: [old] }, cityList: [city], fetchImpl: async () => { throw new Error(); } });
  assert.equal(snapshot.records[0].timestamp, old.timestamp);
  assert.equal(snapshot.generatedAt, new Date(now).toISOString());
});
