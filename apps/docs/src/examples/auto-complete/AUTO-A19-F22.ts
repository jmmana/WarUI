import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F22',
  'Multi-select chips with touch-sized removal in sheet mode',
  'In a multi-select sheet the done button closes it and chips keep touch-sized remove buttons.',
  [
    ['multiple', true],
    ['presentationMode', 'sheet'],
    ['sheetDoneLabel', 'Done'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
