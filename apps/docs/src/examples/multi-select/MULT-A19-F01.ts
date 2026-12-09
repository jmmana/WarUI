import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F01',
  'Basic change event',
  'Every change emits war-change with the new value.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
  },
);
