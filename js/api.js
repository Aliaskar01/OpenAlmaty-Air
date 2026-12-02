import { freshness, timestampMs, validPm, categoryForAqi } from './aqi.js';

export class DataError extends Error {
  constructor(code) { super(code); this.name = 'DataError'; this.code = code; }
}

export async function fetchJson(url, { fetchImpl = fetch, signal, timeoutMs = 10000, headers = {} } = {}) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) controller.abort();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  try {
    const response = await fetchImpl(url, { signal: controller.signal, headers, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!response.ok) throw new DataError(response.status === 429 ? 'rateLimit' : 'http');
    return await response.json();
  } catch (error) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    if (timedOut) throw new DataError('timeout');
    if (error instanceof DataError) throw error;
    throw new DataError(error instanceof SyntaxError ? 'invalidData' : 'network');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

export function modelUrl(city) {
  const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
  url.search = new URLSearchParams({ latitude: city.latitude, longitude: city.longitude,
    current: 'pm2_5,us_aqi', timezone: 'GMT', timeformat: 'unixtime', domains: 'cams_global' });
  return url.href;
}

export function parseModel(data, cityId, now = Date.now()) {
  const value = data?.current;
  if (!value || data.current_units?.time !== 'unixtime' || !['μg/m³', 'µg/m³'].includes(data.current_units?.pm2_5)
    || !validPm(value.pm2_5) || typeof value.time !== 'number' || !Number.isFinite(value.time)
    || Math.abs(value.time) > 8.64e12) throw new DataError('invalidData');
  const timestamp = new Date(value.time * 1000).toISOString();
  if (freshness(timestamp, now) === 'invalid') throw new DataError('invalidData');
  const aqi = data.current_units?.us_aqi === 'USAQI' && categoryForAqi(value.us_aqi) ? Math.round(value.us_aqi) : null;
  return { cityId, source: 'open-meteo', kind: 'model', pm25: value.pm2_5, unit: 'µg/m³', aqi,
    timestamp, methodology: 'open-meteo-us-aqi', attribution: 'Open-Meteo / CAMS' };
}

export function validateRecord(record, cityId, now = Date.now()) {
  if (!record || record.cityId !== cityId || !validPm(record.pm25) || record.unit !== 'µg/m³'
    || freshness(record.timestamp, now) === 'invalid') return null;
  if (record.source === 'openaq' && record.kind === 'observation' && Number.isInteger(record.stationId)
    && Number.isInteger(record.sensorId) && typeof record.stationName === 'string'
    && typeof record.attribution === 'string' && Array.isArray(record.licenses) && record.licenses.length) {
    return { ...record, aqi: null, methodology: null };
  }
  if (record.source === 'open-meteo' && record.kind === 'model' && record.methodology === 'open-meteo-us-aqi') {
    return { ...record, aqi: categoryForAqi(record.aqi) ? Math.round(record.aqi) : null };
  }
  return null;
}

export function parseSnapshot(data, cityId, now = Date.now()) {
  if (data?.schemaVersion !== 1 || !Array.isArray(data.records)) throw new DataError('invalidData');
  return data.records.map((record) => validateRecord(record, cityId, now)).filter(Boolean);
}

export async function loadAirQuality(city, { fetchImpl = fetch, signal, now = Date.now(), previous = null } = {}) {
  const options = { fetchImpl, signal };
  const [snapshot, live] = await Promise.allSettled([
    fetchJson(new URL('../data/air-quality.json', import.meta.url), options).then((data) => parseSnapshot(data, city.id, now)),
    fetchJson(modelUrl(city), options).then((data) => parseModel(data, city.id, now)),
  ]);
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  const records = snapshot.status === 'fulfilled' ? snapshot.value : [];
  for (const record of [previous?.measurement, previous?.model]) {
    const valid = validateRecord(record, city.id, now);
    if (valid) records.push(valid);
  }
  const newest = (source) => records.filter((r) => r.source === source)
    .sort((a, b) => timestampMs(b.timestamp) - timestampMs(a.timestamp))[0] ?? null;
  const observation = newest('openaq');
  const model = live.status === 'fulfilled' ? live.value : newest('open-meteo');
  const measurement = observation && freshness(observation.timestamp, now) === 'fresh' ? observation
    : model && freshness(model.timestamp, now) === 'fresh' ? model : observation ?? model;
  return { measurement, model, observation, cached: live.status !== 'fulfilled',
    error: live.status === 'rejected' ? live.reason.code ?? 'network' : null };
}
