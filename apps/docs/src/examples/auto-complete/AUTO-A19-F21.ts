import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F21',
  'Browser autofill detection and value sync',
  'autofillBehavior resolveToOption picks the option that matches autofilled text.',
  [['autofillBehavior', 'resolveToOption']],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
