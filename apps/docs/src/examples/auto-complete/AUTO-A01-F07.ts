import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F07',
  'Strict selection vs free-text values',
  'With allow-custom, Enter commits text that matches no option; without it the text reverts.',
  [['allow-custom', true]],
  { actions: [['Read value', (f) => ({ value: f.value })]] },
);
