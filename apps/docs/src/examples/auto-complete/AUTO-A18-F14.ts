import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F14',
  'RTL caret and keyboard behaviour',
  'In RTL the arrow keys that move between tags follow the reading direction.',
  [
    ['dir', 'rtl'],
    ['multiple', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
      f.setValues(['Bogota', 'Lima']);
    },
  },
);
