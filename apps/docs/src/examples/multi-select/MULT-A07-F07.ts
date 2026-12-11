import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F07',
  'Clear only matching filter',
  'clearMatching removes only selected options that match the active filter.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil'];
      f.setFilter('bra');
    },
    actions: [
      [
        'Clear matching',
        (f) => ({ changed: f.clearMatching(), value: f.value }),
      ],
    ],
  },
);
