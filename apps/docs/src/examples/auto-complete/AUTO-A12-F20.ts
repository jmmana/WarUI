import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F20',
  'Responsive mobile presentation mode',
  'presentationMode auto turns the list into a bottom sheet below mobileBreakpoint.',
  [
    ['presentationMode', 'auto'],
    ['mobileBreakpoint', 640],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
