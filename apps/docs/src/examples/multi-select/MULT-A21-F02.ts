import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F02',
  'Custom element',
  'The component is the plain custom element war-multi-select with attributes and properties.',
  [['max-selected', '3']],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
  },
);
