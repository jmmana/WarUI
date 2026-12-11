import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F22',
  'Headless hook with prop getters',
  'autoCompleteCreateHeadless returns state and prop getters for your own markup (see the code panel).',
  [],
  {
    actions: [['Open and pick first', () => 'see autoCompleteCreateHeadless']],
    setup: (f) => {
      f.options = ['One', 'Two'];
    },
  },
);
