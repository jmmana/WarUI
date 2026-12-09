import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { places } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F07',
  'Accent- and diacritic-insensitive matching',
  'With ignore-diacritics the accented and plain spellings match each other.',
  [['ignore-diacritics', true]],
  { options: places },
);
