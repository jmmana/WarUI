import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F05',
  'Loading states (options and validation)',
  'An async validator runs (validationPending) while options may also load.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    actions: [['Pending?', (f) => ({ pending: f.validationPending })]],
    setup: (f) => {
      f.options = countries;
      f.asyncValidators = [
        async () => {
          await new Promise((r) => setTimeout(r, 700));
          return null;
        },
      ];
    },
  },
);
