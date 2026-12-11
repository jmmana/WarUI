import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F14',
  'Backspace to Edit Last Entry',
  'backspaceEdit moves the last chip back into the input.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.backspaceEdit = true;
      f.value = ['draft'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
