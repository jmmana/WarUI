import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F02',
  'Edit activation and type-to-start seeding',
  'startEdit(seed) opens the list with the first typed key already in the input.',
  [],
  {
    actions: [['Start edit with "a"', (f) => f.startEdit('a')]],
    setup: (f) => {
      f.options = [
        { id: 'ada', name: 'Ada Lovelace' },
        { id: 'grace', name: 'Grace Hopper' },
        { id: 'alan', name: 'Alan Turing' },
      ];
      f.textField = 'name';
      f.valueField = 'id';
    },
  },
);
