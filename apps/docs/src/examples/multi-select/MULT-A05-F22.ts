import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F22',
  'Bulk Paste with Partial Failure Summary',
  'Each pasted token runs on its own; the summary counts the outcomes.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.entryPattern = '^[a-z]+$';
    },
    actions: [['Paste ok,N0,ok,fine', (f) => f.pasteEntries('ok,N0,ok,fine')]],
  },
);
