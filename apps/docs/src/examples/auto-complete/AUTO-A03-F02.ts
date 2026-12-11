import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { cities, people, produce } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F02',
  'StartsWith Matcher',
  'match-mode="startsWith": "san" finds San Diego and San Francisco but not Las Vegas.',
  [['match-mode', 'startsWith']],
  { options: cities },
);
