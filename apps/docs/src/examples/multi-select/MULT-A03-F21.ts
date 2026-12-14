import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F21',
  'Locked (non-removable) individual tags',
  'Locked values show no remove button and survive clear.',
  [['clearable', true]],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
      f.lockedValues = ['Brazil'];
    },
    actions: [['clear()', (f) => f.clear()]],
  },
);
