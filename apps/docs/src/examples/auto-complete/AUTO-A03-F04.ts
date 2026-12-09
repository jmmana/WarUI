import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { places } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F04',
  'Diacritic-Insensitive Matching',
  'With ignore-diacritics, "cafe" finds Café and "zurich" finds Zürich.',
  [['ignore-diacritics', true]],
  { options: places },
);
