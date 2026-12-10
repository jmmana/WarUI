import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F17',
  'Custom tag template',
  'tagTemplate renders the content of each chip.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
      f.tagTemplate = (_v, label) =>
        `${label.slice(0, 3).toUpperCase()} · ${label}`;
    },
  },
);
