import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F13',
  'Virtual-keyboard-aware popup positioning',
  'keyboardAware keeps the list above the on-screen keyboard through --war-keyboard-inset.',
  [
    ['keyboardAware', true],
    ['presentationMode', 'sheet'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
