import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F08',
  'Asynchronous validation with debounce',
  'validateEntry returns a promise that checks the name against a list.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.validateEntry = (t) =>
        new Promise((ok) =>
          setTimeout(() => ok(countries.includes(t) || 'unknown country'), 300),
        );
    },
  },
);
