import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { translations, translate } from '../js/translations.js';
import { cities, findCity } from '../js/cities.js';
import { categories } from '../js/aqi.js';

function keys(value, prefix = '') {
  return Object.entries(value).flatMap(([key, child]) => typeof child === 'string' ? [`${prefix}${key}`] : keys(child, `${prefix}${key}.`)).sort();
}
test('EN, RU and KK have complete matching translation keys and nonempty text', () => {
  const baseline = keys(translations.en);
  for (const language of ['en', 'ru', 'kk']) {
    assert.deepEqual(keys(translations[language]), baseline);
    for (const key of baseline) assert.ok(translate(language, key).trim(), `${language}.${key}`);
    for (const category of categories) {
      assert.ok(translations[language].categories[category]);
      assert.ok(translations[language].advice[category]);
      assert.ok(translations[language].adviceBody[category]);
    }
  }
});
test('all declarative UI translations exist in each language', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  for (const [, key] of html.matchAll(/data-i18n="([^"]+)"/g)) for (const language of ['en', 'ru', 'kk']) {
    assert.notEqual(translate(language, key), key, `${language}.${key}`);
  }
});
test('five unique Kazakhstan city centres have valid coordinates and translated names', () => {
  assert.equal(cities.length, 5);
  assert.equal(new Set(cities.map((city) => city.id)).size, 5);
  assert.equal(findCity('unknown').id, 'almaty');
  for (const city of cities) {
    assert.ok(city.latitude >= 40 && city.latitude <= 56);
    assert.ok(city.longitude >= 46 && city.longitude <= 88);
    for (const language of ['en', 'ru', 'kk']) assert.ok(city.names[language]);
  }
});
