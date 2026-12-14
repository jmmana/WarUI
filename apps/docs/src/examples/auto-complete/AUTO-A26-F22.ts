import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A26-F22',
  'Typed configuration playground',
  'WarAutocomplete is typed: the item shape, textField and valueField are checked against each other in your editor.',
  [
    ['textField', 'name'],
    ['valueField', 'id'],
  ],
  {
    setup: (f) => {
      f.options = [
        { id: 1, name: 'Alpha' },
        { id: 2, name: 'Beta' },
      ];
    },
  },
);
