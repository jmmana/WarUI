import {
  warMultiSelectExample,
  typeText,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F11',
  'Live-region announcement of filter results',
  'The count of matches is announced after typing; announce-delay waits until typing pauses.',
  [['announce-delay', '300']],
  {
    setup: (f) => {
      f.options = ['Ana', 'Beto', 'Carlos', 'Diana'];
      f.show();
    },
    actions: [['Type "an"', (f) => typeText(f, 'an')]],
  },
);
