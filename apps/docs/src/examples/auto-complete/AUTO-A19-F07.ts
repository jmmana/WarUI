import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F07',
  'Full-screen sheet anatomy: header, embedded input and close',
  'The sheet has a title, a close button and a done button; sheet-closed reports the reason.',
  [
    ['presentationMode', 'fullscreen'],
    ['sheetTitle', 'Choose a city'],
    ['sheetCloseLabel', 'Close'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
