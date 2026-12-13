import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F09',
  'Sheet enter/exit transitions with reduced-motion support',
  'sheetAnimation picks slide, fade or none; prefers-reduced-motion switches it off.',
  [
    ['presentationMode', 'sheet'],
    ['sheetAnimation', 'slide'],
    ['sheetAnimationDuration', 300],
    ['respectReducedMotion', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
