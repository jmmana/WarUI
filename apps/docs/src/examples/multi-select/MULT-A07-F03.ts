import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F03',
  'Tri-state select-all indicator',
  'The select-all button is mixed when only some options are selected.',
  [['select-all', true]],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
