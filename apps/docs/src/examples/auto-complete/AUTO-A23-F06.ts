import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F06',
  'Arrow key ownership between popup and grid',
  'arrowKeysNavigateGridWhenClosed leaves the arrows to the grid until the list is opened.',
  [['arrowKeysNavigateGridWhenClosed', true]],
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
