import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F13',
  'Strict vs Free-Text Commit',
  'Strict by default: unmatched text reverts. With allow-custom, Enter keeps the typed text as the value.',
  [['allow-custom', true]],
  { actions: [['Read value', (f) => ({ value: f.value })]] },
);
