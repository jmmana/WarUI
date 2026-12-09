import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F24',
  'Documented event ordering timeline',
  'Removing a chip fires war-tag-remove first and war-change after it.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
