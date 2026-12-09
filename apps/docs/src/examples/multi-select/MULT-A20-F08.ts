import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F08',
  'Select All / Deselect All with Scope',
  'invert() works on the visible options only.',
  [['select-all', true]],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
    actions: [['invert()', (f) => f.invert()]],
  },
);
