import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A06-F02',
  'Label, floating label and layout',
  'The label sits on top, beside or floats.',
  {
    fields: [
      [
        ['label', 'Top'],
        ['value', '1'],
      ],
      [
        ['label', 'Beside'],
        ['label-position', 'start'],
        ['value', '1'],
      ],
      [
        ['label', 'Floating'],
        ['label-position', 'floating'],
      ],
    ],
  },
);
