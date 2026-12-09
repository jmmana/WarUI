import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F26',
  'RTL and bidirectional tag rendering',
  'With dir rtl the chips and the remove buttons flow right to left.',
  [],
  {
    setup: (f) => {
      f.dir = 'rtl';
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
