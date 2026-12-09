import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F07',
  'aria-autocomplete Modes and Inline Completion',
  'The input announces list-style autocompletion through aria-autocomplete.',
  [],
  { actions: [['Inspect ARIA', (f) => ariaSnapshot(f)]] },
);
