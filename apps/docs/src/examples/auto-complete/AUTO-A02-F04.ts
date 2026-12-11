import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
export default warAutocompleteExample(
  'AUTO-A02-F04',
  'Function accessors and nested paths',
  'textAccessor and valueAccessor read nested objects.',
  [],
  {
    options: [
      { id: 1, owner: { name: 'Ada' } },
      { id: 2, owner: { name: 'Grace' } },
    ],
    setup: (f) => {
      f.textAccessor = (r) => (r as { owner: { name: string } }).owner.name;
      f.valueAccessor = (r) => (r as { id: number }).id;
    },
    actions: [['Read value', (f) => ({ value: f.selectedValue })]],
  },
);
