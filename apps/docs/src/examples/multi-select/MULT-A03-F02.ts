import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F02',
  'Remove button on each tag',
  'Each chip has a remove button; clicking it deselects the value.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
