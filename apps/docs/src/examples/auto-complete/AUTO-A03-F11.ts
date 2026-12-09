import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { cities } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F11',
  'Word-Start Matching',
  'match="wordStart": the text must start a word, so "city" finds Mexico City and Salt Lake City.',
  [['match', 'wordStart']],
  { options: cities },
);
