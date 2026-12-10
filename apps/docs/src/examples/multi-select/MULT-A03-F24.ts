import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F24',
  'Tag click and activation events',
  'Clicking a chip fires war-tag-click with its value and index.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
