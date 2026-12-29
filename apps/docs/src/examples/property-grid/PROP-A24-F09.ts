import { check } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F09',
  title: 'Numbers as the locale writes them',
  expected:
    'Separators, grouping and minus follow the locale; the value does not change.',
  code: "api.getDisplayValue('width');",
  locales: ['en-US', 'de-DE', 'fr-FR', 'hi-IN', 'de-CH'],
  controls: [
    {
      name: 'digits',
      label: 'Maximum fraction digits',
      type: 'text',
      default: '2',
    },
    check('grouping', 'Grouping', true),
  ],
  grid: (values) => ({
    value: { width: 1234.5, opacity: 0.75, offset: -42 },
    descriptors: {
      width: {
        numberFormat: {
          maximumFractionDigits: Number(values['digits']),
          useGrouping: values['grouping'] === true,
        },
      },
    },
  }),
  run: (grid, api, log) =>
    log(`${api.getDisplayValue('width')} = ${JSON.stringify(grid.value)}`),
});
