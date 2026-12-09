import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F23',
  'Auto-commit on exact label match',
  'With allow-custom, typing a label that matches an option exactly and pressing Enter commits that option, not a custom value.',
  [['allow-custom', true]],
);
