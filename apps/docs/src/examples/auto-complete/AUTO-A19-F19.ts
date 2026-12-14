import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F19',
  'Safe-area insets in sheet mode',
  'respectSafeArea pads the sheet by the device safe areas (--war-ac-safe-top/bottom).',
  [
    ['presentationMode', 'fullscreen'],
    ['respectSafeArea', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
