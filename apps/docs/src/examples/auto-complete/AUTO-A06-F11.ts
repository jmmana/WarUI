import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const items = [
  { id: 1, n: 'Apple', g: 'Fruit' },
  { id: 2, n: 'Apricot', g: 'Fruit' },
  { id: 3, n: 'Avocado', g: 'Fruit' },
  { id: 4, n: 'Carrot', g: 'Vegetable' },
  { id: 5, n: 'Leek', g: 'Vegetable' },
  { id: 6, n: 'Salt', g: null },
];

export default warAutocompleteExample(
  'AUTO-A06-F11',
  'Auto-expand collapsed groups on match',
  'Typing expands collapsed groups that have matches.',
  [
    ['group-by', 'g'],
    ['collapsible-groups', true],
    ['expand-on-match', true],
  ],
  {
    setup: (f) => {
      f.options = items;
      f.textField = 'n';
      f.valueField = 'id';
      f.collapsedGroups = 'all';
    },
  },
);
