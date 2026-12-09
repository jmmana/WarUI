import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F14',
  'Resolving values missing from options',
  'A value that is missing from the options keeps its text; the form still submits it.',
  [
    ['value', 'Atlantis'],
    ['name', 'country'],
  ],
  { form: true },
);
