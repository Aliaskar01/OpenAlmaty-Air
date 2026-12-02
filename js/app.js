import { cities, findCity } from './cities.js';
import { translations, translate } from './translations.js';
import { loadAirQuality } from './api.js';
import { adviceFor, categoryForAqi, categories, freshness, ranges, timestampMs } from './aqi.js';
import { repositoryUrl } from './config.js';

const element = (id) => document.getElementById(id);
const text = (id, value) => { element(id).textContent = value; };
function preference(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Preferences are optional in private browsing. */ }
}
let language = preference('language', 'en');
if (!Object.hasOwn(translations, language)) language = 'en';
let city = findCity(preference('city', 'almaty'));
let current = null;
let loading = true;
let controller;
let requestId = 0;
const memoryCache = new Map();
const t = (key) => translate(language, key);

function formatTime(timestamp) {
  if (!Number.isFinite(timestampMs(timestamp))) return '—';
  return new Intl.DateTimeFormat({ en: 'en-GB', ru: 'ru-RU', kk: 'kk-KZ' }[language], {
    timeZone: 'Asia/Almaty', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date(timestamp));
}
function sourceLabel(record) {
  return record?.source === 'openaq' ? `OpenAQ · ${t('stationBadge')} · ${record.stationName}`
    : record ? `Open-Meteo / CAMS · ${t('modelBadge')}` : t('noData');
}
function renderLicenses(record) {
  const container = element('station-licenses');
  container.replaceChildren();
  for (const license of record?.licenses ?? []) {
    const paragraph = document.createElement('p');
    paragraph.textContent = [license.name, license.attribution].filter(Boolean).join(' · ');
    if (typeof license.url === 'string' && /^https:\/\//.test(license.url)) {
      const link = document.createElement('a');
      link.href = license.url;
      link.textContent = license.name;
      paragraph.append(' · ', link);
    }
    container.append(paragraph);
  }
}

function renderData() {
  const model = loading ? null : current?.model;
  const measurement = loading ? null : current?.measurement;
  const advice = adviceFor(model);
  const category = advice === 'unknown' ? null : categoryForAqi(model.aqi);
  element('results').setAttribute('aria-busy', String(loading));
  element('refresh').disabled = loading;
  element('refresh').lastElementChild.textContent = t(loading ? 'refreshing' : 'refresh');
  text('selected-city', city.names[language]);
  text('aqi-city', city.names[language]);
  text('coordinates', `${city.latitude.toFixed(4)}° N · ${city.longitude.toFixed(4)}° E`);
  text('aqi-value', model && categoryForAqi(model.aqi) ? model.aqi : '—');
  text('category', loading ? t('loading') : model && freshness(model.timestamp) !== 'fresh' ? t('stale') : category ? t(`categories.${category}`) : t('unknown'));
  element('aqi-card').dataset.category = category ?? 'unknown';
  text('status-symbol', category === 'good' ? '✓' : category ? '!' : '?');
  text('advice-title', t(advice === 'unknown' ? 'adviceUnknown' : `advice.${advice}`));
  text('advice-body', t(advice === 'unknown' ? 'adviceUnknownBody' : `adviceBody.${advice}`));
  text('pm-value', measurement ? new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(measurement.pm25) : '—');
  text('pm-source', sourceLabel(measurement));
  text('pm-time', measurement ? `${t(measurement.source === 'openaq' ? 'stationTime' : 'modelTime')}: ${formatTime(measurement.timestamp)} · ${t(freshness(measurement.timestamp))}` : '');
  text('model-time', model ? formatTime(model.timestamp) : '—');
  text('model-delivery', model ? t(current.cached ? 'cached' : 'live') : t('noData'));
  text('model-age', model ? t('age').replace('{minutes}', Math.max(0, Math.floor((Date.now() - timestampMs(model.timestamp)) / 60000))) : '');
  text('freshness', loading ? t('refreshing') : model ? t(freshness(model.timestamp)) : t('noData'));
  const observation = loading ? null : current?.observation;
  text('station-detail', observation
    ? `${sourceLabel(observation)} · ${observation.pm25} µg/m³ · ${formatTime(observation.timestamp)} · ${t(freshness(observation.timestamp))} · ${t('snapshot')} · ${observation.attribution}`
    : t('noStation'));
  renderLicenses(observation);
  const notice = element('notice');
  notice.hidden = !loading && !current?.error;
  notice.textContent = loading ? t('loading') : current?.error ? `${t(current.error)} ${current.model ? t('fallbackNotice') : ''}` : '';
  text('result-announcement', loading ? '' : `${city.names[language]}: ${element('category').textContent}. ${element('advice-title').textContent}.`);
}

function renderLanguage() {
  document.documentElement.lang = language;
  document.title = t('pageTitle');
  document.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
  element('languages').setAttribute('aria-label', t('language'));
  document.querySelector('.header-nav').setAttribute('aria-label', t('dashboard'));
  document.querySelector('.control-bar').setAttribute('aria-label', t('city'));
  document.querySelectorAll('[data-lang]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.lang === language)));
  element('city').replaceChildren(...cities.map((item) => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = item.names[language];
    option.selected = item.id === city.id;
    return option;
  }));
  element('legend').replaceChildren(...categories.map((category, index) => {
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.dataset.category = category;
    const range = document.createElement('strong');
    range.textContent = ranges[index];
    const name = document.createElement('span');
    name.textContent = t(`categories.${category}`);
    item.append(range, name);
    return item;
  }));
  renderData();
}

async function refresh() {
  const id = ++requestId;
  controller?.abort();
  controller = new AbortController();
  const requestedCity = city;
  loading = true;
  renderData();
  try {
    const result = await loadAirQuality(requestedCity, { signal: controller.signal, previous: memoryCache.get(requestedCity.id) });
    if (id !== requestId) return;
    current = result;
    memoryCache.set(requestedCity.id, result);
  } catch (error) {
    if (id !== requestId || error.name === 'AbortError') return;
    current = { error: error.code ?? 'network' };
  } finally {
    if (id === requestId) { loading = false; renderData(); }
  }
}
element('city').addEventListener('change', (event) => {
  city = findCity(event.target.value);
  savePreference('city', city.id);
  current = null;
  refresh();
});
element('refresh').addEventListener('click', refresh);
document.querySelectorAll('[data-lang]').forEach((button) => button.addEventListener('click', () => {
  language = button.dataset.lang;
  savePreference('language', language);
  renderLanguage();
}));
if (/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(repositoryUrl)) {
  element('repository-link').href = repositoryUrl;
  element('repository-link').hidden = false;
}
renderLanguage();
refresh();
// Re-evaluate expiry even when the tab is left open. No persistent air-data cache.
setInterval(renderData, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderData(); });
