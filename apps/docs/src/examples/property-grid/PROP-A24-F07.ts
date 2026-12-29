import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F07',
  title: 'Translated labels, categories and options',
  expected: 'Maps and message keys change with the locale.',
  code: "descriptors.width = { label: { en: 'Width', de: 'Breite' } };",
  locales: ['en-US', 'de-DE'],
  controls: [
    choice('style', 'Descriptor style', 'map', ['map', 'key', 'resolver']),
  ],
  grid: (values) => ({
    value: { width: 3, align: 'start' },
    messages: { 'label.width': 'Width (key)' },
    descriptors: {
      width: {
        label:
          values['style'] === 'key'
            ? { key: 'label.width' }
            : { en: 'Width', de: 'Breite' },
        category: { en: 'Size', de: 'Maß' },
      },
      align: {
        type: 'select',
        options: ['start', 'end'],
        enumLabels: { start: { en: 'Start', de: 'Anfang' } },
      },
    },
    ...(values['style'] === 'resolver' && {
      labelResolver: ({ path, kind }) => `${kind}:${path.join('.')}`,
    }),
  }),
});
