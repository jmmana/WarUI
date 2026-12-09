import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F11',
  'Enter Commit Rules',
  'Enter commits the active option; with none active it commits the exact label match or, with allow-custom, the text.',
  [['allow-custom', true]],
);
