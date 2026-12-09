import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F04',
  'Readonly state',
  'A read-only field keeps its value and is still submitted.',
  [
    ['readonly', true],
    ['value', 'Germany'],
    ['name', 'country'],
  ],
  { form: true },
);
