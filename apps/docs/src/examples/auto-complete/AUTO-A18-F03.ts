import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F03',
  'Runtime locale switching without losing state',
  'Switch the locale from a button; the typed text and value stay.',
  [['value', 'Germany']],
  {
    actions: [
      [
        'Spanish',
        (f) => {
          f.locale = 'es';
          return f.noResultsText;
        },
      ],
      [
        'English',
        (f) => {
          f.locale = 'en';
          return f.noResultsText;
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
