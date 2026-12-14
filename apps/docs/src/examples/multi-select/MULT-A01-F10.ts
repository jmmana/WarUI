import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F10',
  'Selection order: insertion order',
  'Values are kept in the order they were chosen, not in option order.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan', 'Austria'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
