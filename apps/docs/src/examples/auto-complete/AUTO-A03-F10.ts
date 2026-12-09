import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { cities } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F10',
  'Token Matching (All or Any Words)',
  'match="tokens": every typed word must appear, in any order ("fran san").',
  [['match', 'tokens']],
  { options: cities },
);
