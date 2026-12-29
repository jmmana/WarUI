import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F22',
  title: 'Translated validation messages',
  expected:
    'Messages and their numbers follow the locale, also after a switch.',
  code: "descriptors.name = { validate: (v) => (String(v).length > 20 ? { key: 'long', params: { max: 20 } } : '') };",
  locales: ['en-US', 'es-ES', 'pl-PL'],
  grid: () => ({
    value: { name: 'Ada', quantity: 1 },
    messages: { long: 'At most {max} characters' },
    descriptors: {
      name: {
        validate: (value) =>
          String(value).length > 20 ? { key: 'long', params: { max: 20 } } : '',
      },
      quantity: { min: 1, max: 10000 },
    },
  }),
});
