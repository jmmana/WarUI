import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F12',
  'TypeScript generics for item types',
  'Typed accessors read a typed item shape: id as value, name as text.',
  [],
  {
    actions: [['Selected item', (f) => f.getSelectedItems()]],
    setup: (f) => {
      f.options = [
        { id: 1, name: 'Ada' },
        { id: 2, name: 'Grace' },
      ];
      f.textAccessor = (i) => (i as { name: string }).name;
      f.valueAccessor = (i) => (i as { id: number }).id;
    },
  },
);
