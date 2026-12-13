import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F03',
  'Pointer tag removal and clear-all',
  'Each chip has a remove button, and the clear-all button empties the selection.',
  [['select-all', true]],
  {
    setup: (f) => {
      f.value = ['Japan', 'Brazil'];
    },
  },
);
