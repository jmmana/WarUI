import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F11',
  'Fuzzy matching with typo tolerance',
  'match="fuzzy": near misses still match, for example "grmny".',
  [['match', 'fuzzy']],
);
