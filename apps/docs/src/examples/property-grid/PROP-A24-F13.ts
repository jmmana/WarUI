import { check } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F13',
  title: 'Alphabetical order by locale',
  expected:
    'Rows follow the collation of the locale, over their translated labels.',
  code: "grid.view = 'alphabetical';\ngrid.sorting = { collator: { numeric: true } };",
  locales: ['sv-SE', 'de-DE', 'es-ES', 'zh-CN'],
  controls: [check('numeric', 'Numeric collation', true)],
  grid: (values) => ({
    view: 'alphabetical',
    value: { zoom: 1, andra: 2, andere: 3, item10: 4, item2: 5 },
    descriptors: {
      zoom: { label: 'Zoom' },
      andra: { label: 'Ändra' },
      andere: { label: 'Andere' },
      item10: { label: 'Item 10' },
      item2: { label: 'Item 2' },
    },
    sorting: { collator: { numeric: values['numeric'] === true } },
  }),
});
