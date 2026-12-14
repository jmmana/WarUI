import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F19',
  'Bidi-safe input and search highlighting',
  'input-dir auto lets typed text pick its own direction.',
  [
    ['input-dir', 'auto'],
    ['highlight', true],
  ],
  {
    setup: (f) => {
      f.options = ['سلام', 'Hello', 'مرحبا'];
    },
    actions: [
      [
        'Inherit',
        (f) => {
          f.inputDir = 'inherit';
        },
      ],
      [
        'Auto',
        (f) => {
          f.inputDir = 'auto';
        },
      ],
    ],
  },
);
