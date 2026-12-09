import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A09-F21',
  'Selected value (chip) template',
  'tagTemplate customises how the selected values look.',
  [],
  {
    setup: (f) => {
      f.value = ['Canada', 'Japan'];
      f.tagTemplate = (_v, label) => `★ ${label}`;
    },
  },
);
