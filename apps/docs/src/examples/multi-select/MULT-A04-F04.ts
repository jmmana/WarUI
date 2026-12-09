import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { places } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F04',
  'Diacritic-insensitive matching',
  'With ignore-diacritics, "cafe" finds Café and "zurich" finds Zürich.',
  [['ignore-diacritics', true]],
  { options: places },
);
