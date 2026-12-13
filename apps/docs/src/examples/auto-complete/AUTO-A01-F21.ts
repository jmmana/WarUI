import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F21',
  'Cancelable change (veto before commit)',
  'beforeValueChange blocks Japan; every other country commits.',
  [['value', 'Germany']],
  {
    options: countries,
    setup: (f) => {
      f.beforeValueChange = (change) => {
        if (change.value === 'Japan') change.preventDefault();
      };
    },
  },
);
