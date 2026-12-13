import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F16',
  'Grid validation integration for lookup cells',
  'required and validators report errors the grid can read through errors.',
  [
    ['required', true],
    ['mustMatch', true],
  ],
  {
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
