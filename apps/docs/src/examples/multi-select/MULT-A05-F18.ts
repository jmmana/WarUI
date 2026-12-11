import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F18',
  'Async Create Hook with Pending State',
  'onCreate persists the entry; the chip is optimistic.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.onCreate = () => new Promise((r) => setTimeout(r, 800));
    },
    actions: [['Paste saving', (f) => f.pasteEntries('saving')]],
  },
);
