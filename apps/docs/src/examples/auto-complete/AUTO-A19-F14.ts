import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F14',
  'Sheet layout adaptation to the virtual keyboard',
  'In sheet mode the list bottom follows the keyboard inset and viewport-change reports it.',
  [
    ['keyboardAware', true],
    ['presentationMode', 'fullscreen'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
