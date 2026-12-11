import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F20',
  'Cross-field and dependent validation',
  'validationContext feeds sibling values to the validators; revalidate() re-runs them.',
  [['error-timing', 'input']],
  {
    actions: [['Revalidate', (f) => f.revalidate()]],
    setup: (f) => {
      f.options = countries;
      f.validationContext = { region: 'EU' };
      f.validators = [
        (v, c) =>
          c.form?.region === 'EU' && v[0] === 'Japan'
            ? 'Japan is not in the EU'
            : null,
      ];
    },
  },
);
