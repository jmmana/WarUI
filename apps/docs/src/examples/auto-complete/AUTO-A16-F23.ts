import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F23',
  'RTL mirroring',
  'In dir rtl the toggle arrow mirrors; mirrorIcons turns that off.',
  [
    ['dir', 'rtl'],
    ['mirrorIcons', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
