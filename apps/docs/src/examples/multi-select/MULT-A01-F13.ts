import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F13',
  'Unknown (Orphan) Value Policy',
  'A value that is not in the options is kept and shown instead of being dropped.',
  [],
  {
    setup: (f) => {
      f.value = ['Atlantis', 'Japan'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
