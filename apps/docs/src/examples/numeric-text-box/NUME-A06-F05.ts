import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A06-F05',
  'Spin button styles',
  'Inline, stacked or split spin buttons.',
  {
    fields: [
      [
        ['label', 'inline'],
        ['show-spinners', true],
        ['spinner-style', 'inline'],
        ['value', '2'],
      ],
      [
        ['label', 'stacked'],
        ['show-spinners', true],
        ['spinner-style', 'stacked'],
        ['value', '2'],
      ],
      [
        ['label', 'split'],
        ['show-spinners', true],
        ['spinner-style', 'split'],
        ['value', '2'],
      ],
    ],
  },
);
