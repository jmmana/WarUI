import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F07',
  'Custom Normalization Hook',
  'normalizeEntry lowercases text before it is stored.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.normalizeEntry = (r) => r.toLowerCase();
    },
    actions: [['Paste Alpha,BETA', (f) => f.pasteEntries('Alpha,BETA')]],
  },
);
