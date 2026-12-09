import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { cities } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F10',
  'Multi-word token matching',
  'match="tokens": every typed word must be present, in any order.',
  [['match', 'tokens']],
  { options: cities },
);
