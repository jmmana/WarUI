import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F17',
  'Option Factory: Mapping Text to Value Objects',
  'createOption turns text into a structured value.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.createOption = (t) => ({ id: t, label: t });
    },
    actions: [['Paste widget', (f) => f.pasteEntries('widget')]],
  },
);
