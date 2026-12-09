import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F18',
  'Rich Change Event Payload',
  'The change event lists the new value, what was added, what was removed and the reason.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
  },
);
