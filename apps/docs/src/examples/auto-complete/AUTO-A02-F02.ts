import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
export default warAutocompleteExample(
  'AUTO-A02-F02',
  'Mixed primitives and normalization',
  'Strings, numbers and booleans in one list; itemToString gives each its text.',
  [],
  {
    options: ['Text', 42, true, 'More'],
    setup: (f) => {
      f.itemToString = (i) => `<${String(i)}>`;
    },
    actions: [['Read value', (f) => ({ value: f.selectedValue })]],
  },
);
