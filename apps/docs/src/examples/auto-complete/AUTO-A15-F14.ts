import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F14',
  'Native form participation and FormData',
  'The field takes part in the native form: Submit lists its entry in FormData.',
  [
    ['name', 'country'],
    ['value', 'Japan'],
  ],
  { form: true },
);
