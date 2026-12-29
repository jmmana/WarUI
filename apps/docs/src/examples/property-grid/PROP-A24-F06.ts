import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F06',
  title: 'Plural forms by locale',
  expected: 'The form follows the plural category of the count.',
  code: "api.formatMessage('changed', { count: 2 });",
  locales: ['en', 'pl', 'ar', 'ru', 'ja', 'cy'],
  controls: [
    { name: 'count', label: 'Changed count', type: 'text', default: '2' },
  ],
  grid: () => ({
    value: { width: 1234.5, opacity: 0.75, offset: -42 },
    messages: {
      changed: {
        type: 'plural',
        argument: 'count',
        variants: {
          '=0': 'nothing changed',
          one: '# property changed (one)',
          two: '# (two)',
          few: '# (few)',
          many: '# (many)',
          other: '# properties changed',
        },
      },
    },
  }),
  run: (_grid, api, log, values) =>
    log(api.formatMessage('changed', { count: Number(values['count']) })),
});
