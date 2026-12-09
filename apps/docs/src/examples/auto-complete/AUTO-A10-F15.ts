import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F15',
  'Free-text Enter with allowCustomValue',
  'With allow-custom, Enter commits the typed text when no option is active.',
  [['allow-custom', true]],
);
