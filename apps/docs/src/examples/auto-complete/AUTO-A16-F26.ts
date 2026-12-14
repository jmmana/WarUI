import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F26',
  'Responsive width and adornment collapse',
  'fullWidth stretches the field and minInputWidth keeps the input usable.',
  [
    ['fullWidth', true],
    ['minInputWidth', 120],
    ['clearable', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
