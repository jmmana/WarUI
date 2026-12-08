import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F20',
  'Locale-aware type-ahead in non-searchable mode',
  'Type-ahead in German towns follows the locale and ignores umlauts.',
  {
    attributes: [['label', 'Ort']],
    options: ['Aachen', 'Ödheim', 'Oberhausen', 'Ulm', 'Überlingen'],
    props: { locale: 'de' },
    actions: {
      'accents matter': (el) => (el.accentSensitive = true),
      'ignore accents': (el) => (el.accentSensitive = false),
      'slow typing 1500 ms': (el) => (el.typeaheadTimeout = 1500),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
