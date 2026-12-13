import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F24',
  'Mobile screen reader support in sheet mode',
  'The sheet keeps the combobox wiring and a live status; getA11yState verifies it.',
  [
    ['presentationMode', 'sheet'],
    ['label', 'City'],
    ['sheetTitle', 'City'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
