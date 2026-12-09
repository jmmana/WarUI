import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F16',
  'Visible-Only Match Highlighting',
  'Only the visible rows are highlighted, because only they exist in the DOM.',
  [
    ['virtual-scroll', true],
    ['highlight', true],
  ],
  { options: bigList },
);
