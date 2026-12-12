import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F24',
  'State reducer override',
  'autoCompleteReduce with a stateReducer keeps the list open after a pick.',
  [],
  {
    actions: [
      ['Reducer note', () => 'stateReducer(proposed, action, previous)'],
    ],
    setup: (f) => {
      f.options = ['One', 'Two'];
    },
  },
);
