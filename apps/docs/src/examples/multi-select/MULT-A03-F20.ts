import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F20',
  'Count-only display mode',
  'display-mode count shows only how many values are selected.',
  [['display-mode', 'count']],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada', 'Colombia', 'Germany'];
    },
  },
);
