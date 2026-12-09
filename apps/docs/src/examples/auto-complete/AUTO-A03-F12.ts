import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F12',
  'Fuzzy Matcher',
  'match="fuzzy": near misses still match, for example "grmny" finds Germany.',
  [['match', 'fuzzy']],
);
