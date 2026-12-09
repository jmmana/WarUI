import { selectDemo, cities, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A22-F12',
  'Selected-only combined with search',
  'Search narrows within the selected set; the empty text names both filters.',
  {
    attributes: [multi, ['label', 'Cities'], ['searchable', true]],
    options: cities,
    props: {
      showSelectedOnly: true,
      keepSelectedOnly: true,
      selectedOnly: true,
      value: ['Boston', 'Bogotá', 'York'],
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
