import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F07',
  'Configurable Enter behaviour after commit',
  'Enter commits the highlighted option; autoHighlight makes the first match the one it commits.',
  [['autoHighlight', true]],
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
