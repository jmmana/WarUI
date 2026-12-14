import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F14',
  'Clear-all event',
  'Clearing everything emits a single war-change listing every removed value.',
  [['select-all', true]],
  {
    setup: (f) => {
      f.value = ['Japan', 'Brazil', 'Canada'];
    },
  },
);
