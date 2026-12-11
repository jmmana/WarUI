import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F20',
  'Screen Reader Announcements for Completion',
  'aria-autocomplete is both for inline; the live region names the completion.',
  [['autofill', 'inline']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
