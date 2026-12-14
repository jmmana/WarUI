import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F01',
  'Responsive presentation mode: popup vs full-screen sheet',
  'presentationMode auto shows a bottom sheet below mobileBreakpoint; getPresentation reports it.',
  [
    ['presentationMode', 'auto'],
    ['mobileBreakpoint', 640],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
