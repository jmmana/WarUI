import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F05',
  'Minimum query length',
  'Filtering starts at three characters.',
  [],
  {
    setup: (f) => {
      f.filterMinLength = 3;
      f.setFilter('b');
    },
    actions: [
      [
        'Type bel',
        (f) => {
          f.setFilter('bel');
          return f.getFilterState();
        },
      ],
    ],
  },
);
