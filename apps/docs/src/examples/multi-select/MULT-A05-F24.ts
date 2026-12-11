import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F24',
  'Visual Distinction of Created Entries',
  'Created chips carry a badge so users can tell them apart.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.createdBadge = true;
      f.pasteEntries('custom');
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
