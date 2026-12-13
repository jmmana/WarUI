import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F16',
  'Created Option Scope',
  'createScope options appends created entries to the list.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.createScope = 'options';
    },
    actions: [['Paste fresh', (f) => f.pasteEntries('fresh')]],
  },
);
