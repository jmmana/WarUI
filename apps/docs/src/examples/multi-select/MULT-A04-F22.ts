import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F22',
  'Programmatic filter control',
  'setFilter, clearFilter and getFilterState drive the search from outside.',
  [],
  {
    setup: (f) => {
      f.setFilter('a');
    },
    actions: [
      [
        'Clear',
        (f) => {
          f.clearFilter();
          return f.getFilterState();
        },
      ],
      ['Read filter', (f) => f.getFilterState()],
    ],
  },
);
