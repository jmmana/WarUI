import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F01',
  'Input change event with reason codes',
  'Every text change emits war-input with the text and the reason (input, commit, clear).',
  [['clearable', true]],
);
