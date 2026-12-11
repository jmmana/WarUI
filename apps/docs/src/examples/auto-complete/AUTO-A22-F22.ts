import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F22',
  'Imperative API via refs across adapters',
  'show, hide, focus, clear and select from one handle.',
  [['clearable', true]],
  {
    actions: [
      [
        'show',
        (f) => {
          f.show();
          return 'open';
        },
      ],
      [
        'hide',
        (f) => {
          f.hide();
          return 'closed';
        },
      ],
      [
        'focus',
        (f) => {
          f.focus();
          return 'focused';
        },
      ],
      [
        'clear',
        (f) => {
          f.clear();
          return 'cleared';
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
