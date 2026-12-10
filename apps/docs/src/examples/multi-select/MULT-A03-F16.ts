import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F16',
  'Dynamic per-tag styling callback',
  'tagColorOf picks a colour for each chip from its value.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
      f.tagColorOf = (v) =>
        v === 'Brazil' ? 'warning' : v === 'Canada' ? 'danger' : 'info';
    },
  },
);
