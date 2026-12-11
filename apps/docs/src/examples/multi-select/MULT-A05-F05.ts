import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F05',
  'Paste Splitting of Lists',
  'Pasted text splits on newlines, commas and tabs.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
    },
    actions: [
      ['Paste red,green\nblue', (f) => f.pasteEntries('red,green\nblue')],
    ],
  },
);
