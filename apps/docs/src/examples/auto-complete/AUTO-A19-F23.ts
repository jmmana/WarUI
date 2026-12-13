import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F23',
  'Partial-height sheet with snap points (detents)',
  'sheetDetents sets the sheet heights; tapping the handle cycles them.',
  [
    ['presentationMode', 'sheet'],
    ['sheetDetents', [0.4, 0.7, 1]],
    ['initialDetent', 0],
    ['expandOnInputFocus', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
