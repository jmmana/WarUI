import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { innerInput } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F08',
  'Resolving an initial value not in the loaded data',
  'A value that is not in the options is still shown as text instead of being dropped.',
  [['value', 'Atlantis']],
  {
    actions: [
      ['Read value', (f) => ({ value: f.value, text: innerInput(f)?.value })],
    ],
  },
);
