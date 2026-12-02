import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryForAqi, freshness, adviceFor, validPm, MAX_AGE_MS } from '../js/aqi.js';

const now = Date.parse('2026-12-02T07:00:00Z');
for (const [value, expected] of [[0, 'good'], [50, 'good'], [51, 'moderate'], [100, 'moderate'],
  [101, 'sensitive'], [150, 'sensitive'], [151, 'unhealthy'], [200, 'unhealthy'], [201, 'veryUnhealthy'],
  [300, 'veryUnhealthy'], [301, 'hazardous'], [500, 'hazardous'], [700, 'hazardous'], [50.5, 'moderate']]) {
  test(`AQI ${value} is ${expected}`, () => assert.equal(categoryForAqi(value), expected));
}
test('invalid AQI never yields a category', () => {
  for (const value of [null, undefined, '', '50', NaN, Infinity, -1, {}, false]) assert.equal(categoryForAqi(value), null);
});
test('PM2.5 accepts zero but rejects missing, strings and negative values', () => {
  assert.equal(validPm(0), true);
  for (const value of [null, undefined, NaN, Infinity, -1, '12']) assert.equal(validPm(value), false);
});
test('freshness uses measurement time, an exact three-hour boundary and future tolerance', () => {
  assert.equal(freshness(new Date(now - MAX_AGE_MS).toISOString(), now), 'fresh');
  assert.equal(freshness(new Date(now - MAX_AGE_MS - 1).toISOString(), now), 'stale');
  assert.equal(freshness(new Date(now + 300001).toISOString(), now), 'invalid');
  for (const value of [null, '', 'yesterday', '2026-12-02T07:00:00']) assert.equal(freshness(value, now), 'invalid');
});
test('every valid AQI category maps to matching school guidance', () => {
  for (const aqi of [20, 80, 120, 180, 240, 400]) assert.equal(adviceFor({ source: 'open-meteo', methodology: 'open-meteo-us-aqi',
    pm25: 10, timestamp: new Date(now).toISOString(), aqi }, now), categoryForAqi(aqi));
});
test('missing, stale, future or unverified AQI cannot provide reassuring advice', () => {
  const base = { source: 'open-meteo', methodology: 'open-meteo-us-aqi', pm25: 3, timestamp: new Date(now).toISOString(), aqi: 10 };
  for (const record of [null, { ...base, aqi: null }, { ...base, pm25: null }, { ...base, source: 'openaq' },
    { ...base, methodology: null }, { ...base, timestamp: new Date(now - MAX_AGE_MS - 1).toISOString() },
    { ...base, timestamp: new Date(now + 600000).toISOString() }]) assert.equal(adviceFor(record, now), 'unknown');
});
