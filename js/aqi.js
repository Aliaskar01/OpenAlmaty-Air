export const MAX_AGE_MS = 3 * 60 * 60 * 1000;
export const FUTURE_TOLERANCE_MS = 5 * 60 * 1000;
export const categories = ['good', 'moderate', 'sensitive', 'unhealthy', 'veryUnhealthy', 'hazardous'];
export const ranges = ['0–50', '51–100', '101–150', '151–200', '201–300', '301+'];

export function validPm(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function categoryForAqi(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  const rounded = Math.round(value);
  return categories[[50, 100, 150, 200, 300, Infinity].findIndex((limit) => rounded <= limit)];
}

export function timestampMs(timestamp) {
  if (typeof timestamp !== 'string' || !/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(timestamp)) return NaN;
  return Date.parse(timestamp);
}

export function freshness(timestamp, now = Date.now()) {
  const time = timestampMs(timestamp);
  if (!Number.isFinite(time) || time > now + FUTURE_TOLERANCE_MS) return 'invalid';
  return now - time > MAX_AGE_MS ? 'stale' : 'fresh';
}

// AQI is supplied by the model provider. Never convert an instantaneous PM value.
export function adviceFor(model, now = Date.now()) {
  if (!model || model.source !== 'open-meteo' || model.methodology !== 'open-meteo-us-aqi'
    || freshness(model.timestamp, now) !== 'fresh' || !validPm(model.pm25)) return 'unknown';
  return categoryForAqi(model.aqi) ?? 'unknown';
}
