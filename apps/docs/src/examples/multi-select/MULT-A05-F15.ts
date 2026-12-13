import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F15',
  'Inline Editing of Created Chips',
  'Double-click or F2 on a created chip moves it back into the input.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.pasteEntries('draft');
    },
    actions: [['Edit draft', (f) => ({ edited: f.editCreated('draft') })]],
  },
);
