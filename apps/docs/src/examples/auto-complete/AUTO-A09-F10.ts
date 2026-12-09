import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F10',
  'Auto-select on blur',
  'With blur-behavior=commit the typed text is committed when focus leaves the field.',
  [
    ['allow-custom', true],
    ['blur-behavior', 'commit'],
  ],
  {},
);
