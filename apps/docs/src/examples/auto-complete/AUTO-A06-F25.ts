import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F25',
  'Grouped multi-select with group select-all',
  'groupSelectAll adds a tri-state checkbox to each group header.',
  [
    ['multiple', true],
    ['groupBy', 'kind'],
    ['groupSelectAll', true],
  ],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'name';
      f.options = [
        { name: 'Apple', kind: 'Fruit' },
        { name: 'Pear', kind: 'Fruit' },
        { name: 'Carrot', kind: 'Vegetable' },
      ];
    },
  },
);
