import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F09',
  'Synchronous Validation with Inline Error',
  'validateEntry rejects text and returns the message.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.validateEntry = (t) => (t === 'admin' ? 'reserved' : true);
    },
    actions: [['Paste admin,user', (f) => f.pasteEntries('admin,user')]],
  },
);
