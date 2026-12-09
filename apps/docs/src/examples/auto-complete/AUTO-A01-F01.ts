import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F01',
  'Uncontrolled autocomplete with default value',
  'The field starts on Germany and keeps its own selection; the log shows each change.',
  [['value', 'Germany']],
);
