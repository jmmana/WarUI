import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { cities, people, produce } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F03',
  'Case Sensitivity Control',
  'case-sensitive: "san" finds nothing, "San" finds the San cities.',
  [['case-sensitive', true]],
  { options: cities },
);
