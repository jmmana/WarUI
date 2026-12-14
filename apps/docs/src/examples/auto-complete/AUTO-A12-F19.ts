import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F19',
  'Virtual keyboard handling',
  'keyboardAware exposes --war-keyboard-inset and fires viewport-change as the keyboard opens.',
  [
    ['keyboardAware', true],
    ['presentationMode', 'sheet'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
