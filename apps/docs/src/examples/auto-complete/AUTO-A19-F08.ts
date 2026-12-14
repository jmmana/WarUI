import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F08',
  'Sheet focus management and focus return',
  'The input is focused when the sheet opens and focus returns to it when the sheet closes.',
  [
    ['presentationMode', 'sheet'],
    ['sheetAutoFocus', true],
    ['sheetRestoreFocus', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
