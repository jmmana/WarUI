import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F23',
  title: 'Announcements and language of values',
  expected: 'Announcements are translated; a value can say its own language.',
  code: "descriptors.product = { valueLang: 'en' };\napi.announce('propertyGridOpened', { name: 'Font' });",
  locales: ['es-ES', 'en-US'],
  controls: [choice('lang', 'valueLang', 'en', ['en', 'ja', 'es'])],
  grid: (values) => ({
    value: { product: 'WarUI', font: { size: 2 } },
    descriptors: { product: { valueLang: String(values['lang']) } },
  }),
  run: (_grid, api) => api.announce('propertyGridOpened', { name: 'font' }),
});
