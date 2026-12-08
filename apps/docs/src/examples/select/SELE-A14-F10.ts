import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F10',
  'Debounced filtering for large datasets',
  'Filtering 10,000 rows runs once after typing pauses.',
  {
    attributes: [
      ['label', 'Row'],
      ['searchable', true],
      ['virtual', true],
    ],
    options: many,
    props: { searchDebounce: 150 },
    actions: {
      'no debounce': (el) => (el.searchDebounce = 0),
      '150 ms': (el) => (el.searchDebounce = 150),
      '500 ms': (el) => (el.searchDebounce = 500),
    },
    events: ['war-filter'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
