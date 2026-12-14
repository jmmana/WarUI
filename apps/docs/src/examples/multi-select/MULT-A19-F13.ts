import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F13',
  'Remove-tag event',
  'Removing a chip emits war-change with the removed value and its reason.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan', 'Brazil'];
    },
  },
);
