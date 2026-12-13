import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F20',
  'Responsive mobile presentation mode',
  'mobileMode auto turns the list into a bottom sheet below mobileBreakpoint.',
  [
    ['mobileMode', 'auto'],
    ['mobileBreakpoint', 640],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
