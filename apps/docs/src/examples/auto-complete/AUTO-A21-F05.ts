import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F05',
  'Create event for new values',
  'creatable adds a create row; the create event carries the typed text.',
  [['creatable', true]],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
      f.onCreate = (text) =>
        new Promise((resolve) => setTimeout(() => resolve(text), 600));
    },
  },
);
