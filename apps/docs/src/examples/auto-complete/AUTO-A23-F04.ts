import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
const people = [
  { id: 'ada', name: 'Ada Lovelace' },
  { id: 'grace', name: 'Grace Hopper' },
];

export default warAutocompleteExample(
  'AUTO-A23-F04',
  'Display Text versus Stored Key Mapping',
  'The cell stores the id; the editor shows the name.',
  [['value', 'grace']],
  {
    actions: [
      ['Stored key', (f) => ({ key: f.selectedValue, text: f.inputValue })],
    ],
    setup: (f) => {
      f.options = people;
      f.textField = 'name';
      f.valueField = 'id';
    },
  },
);
