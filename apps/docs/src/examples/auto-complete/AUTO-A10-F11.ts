import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F11',
  'Auto-highlight policy on filter',
  'With auto-highlight the first match is active after every filter change, so Enter picks it.',
  [['auto-highlight', true]],
);
