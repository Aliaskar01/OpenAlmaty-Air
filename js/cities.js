// WGS84 city centres; provenance and verification are recorded in docs/SOURCES.md.
export const cities = Object.freeze([
  { id: 'almaty', latitude: 43.2525, longitude: 76.9115, names: { en: 'Almaty', ru: 'Алматы', kk: 'Алматы' } },
  { id: 'astana', latitude: 51.1801, longitude: 71.446, names: { en: 'Astana', ru: 'Астана', kk: 'Астана' } },
  { id: 'shymkent', latitude: 42.3099, longitude: 69.6004, names: { en: 'Shymkent', ru: 'Шымкент', kk: 'Шымкент' } },
  { id: 'karaganda', latitude: 49.8019, longitude: 73.1021, names: { en: 'Karaganda', ru: 'Караганда', kk: 'Қарағанды' } },
  { id: 'oskemen', latitude: 49.9714, longitude: 82.6059, names: { en: 'Ust-Kamenogorsk', ru: 'Усть-Каменогорск', kk: 'Өскемен' } },
]);

export const findCity = (id) => cities.find((city) => city.id === id) ?? cities[0];
