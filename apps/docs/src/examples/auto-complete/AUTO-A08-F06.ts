import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F06',
  'Async create with pending and rollback',
  "onCreate returns a promise; the tag is pending, and 'fail' rolls back.",
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.onCreate = (t) =>
        new Promise((ok, no) =>
          setTimeout(
            () => (t === 'fail' ? no(new Error('rejected')) : ok(t)),
            800,
          ),
        );
    },
  },
);
