import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F09',
  'Minimum Selection Limit',
  'min-selected keeps at least one value: the last chip cannot be removed.',
  [['min-selected', '1']],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
  },
);
