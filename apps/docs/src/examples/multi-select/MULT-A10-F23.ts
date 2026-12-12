import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A10-F23',
  'Async create with optimistic update',
  'createHandler saves the entry; the chip is optimistic and rolls back on failure.',
  [],
  {
    setup: (f) => {
      f.options = [];
      f.debounce = 0;
      f.allowCreate = true;
      f.createHandler = () => new Promise((r) => setTimeout(r, 500));
    },
    actions: [['Paste', (f) => f.pasteEntries('newtag')]],
  },
);
