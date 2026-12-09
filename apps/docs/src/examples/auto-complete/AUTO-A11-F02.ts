import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { ariaSnapshot } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F02',
  'Accessible Name via Visible Label',
  'The label attribute becomes the accessible name of the input and of the list.',
  [['label', 'Country of residence']],
  { actions: [['Inspect ARIA', (f) => ariaSnapshot(f)]] },
);
