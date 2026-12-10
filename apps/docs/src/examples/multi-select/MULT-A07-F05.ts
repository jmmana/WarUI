import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F05',
  'Invert selection',
  'invert() selects what is not selected and deselects what is.',
  [['select-all', true]],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
    actions: [['invert()', (f) => f.invert()]],
  },
);
