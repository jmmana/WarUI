import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F15',
  'Tag colours from a palette',
  'tag-color success paints every chip with the success colour.',
  [['tag-color', 'success']],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
