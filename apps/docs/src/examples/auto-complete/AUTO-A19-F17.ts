import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F17',
  'Hardware/system Back closes the sheet',
  'closeOnHistoryBack lets the system Back gesture close the sheet; sheet-closed reports reason back.',
  [
    ['presentationMode', 'sheet'],
    ['closeOnHistoryBack', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
