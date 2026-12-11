import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F12',
  'State Data Attributes for Styling',
  'data-open, data-loading, data-invalid on the host and data-active/selected/disabled on options.',
  [['required', true]],
  {
    actions: [
      [
        'Host data attributes',
        (f) => ({
          open: f.hasAttribute('data-open'),
          filled: f.hasAttribute('data-filled'),
        }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
