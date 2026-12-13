import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F21',
  'Undo and redo of lookup edits',
  'undo and redo step through the values chosen in the field.',
  [],
  {
    actions: [
      ['Undo', (f) => f.undo()],
      ['Redo', (f) => f.redo()],
    ],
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
