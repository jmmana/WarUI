import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { places } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A18-F10',
  'Locale-sensitive filtering with accent and case folding',
  'With ignore-diacritics the accented and plain spellings match each other.',
  [['ignore-diacritics', true]],
  { options: places },
);
