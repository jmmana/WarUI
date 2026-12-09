import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F05',
  "Max visible tag count with '+N more' summary",
  'max-tag-count shows two chips and sums the rest in a +n more button.',
  [['max-tag-count', '2']],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada', 'Colombia', 'Germany'];
    },
  },
);
