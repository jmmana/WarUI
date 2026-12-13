import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F20',
  'Paste with bulk add and partial rejection',
  'Pasted text splits on pasteDelimiters and reports what matched.',
  [],
  {
    setup: (f) => {
      f.allowCreate = false;
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [['Delimiters', (f) => ({ delimiters: f.pasteDelimiters })]],
  },
);
