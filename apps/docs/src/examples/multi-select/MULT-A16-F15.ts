import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F15',
  'Locked Chips and Disabled Options',
  'A locked chip has no remove button and keeps its place after clear.',
  [['clearable', true]],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil'];
      f.lockedValues = ['Austria'];
    },
  },
);
