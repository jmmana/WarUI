import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F16',
  'Background scroll lock while sheet is open',
  'lockBodyScroll stops the page behind the sheet from scrolling.',
  [
    ['presentationMode', 'sheet'],
    ['lockBodyScroll', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
