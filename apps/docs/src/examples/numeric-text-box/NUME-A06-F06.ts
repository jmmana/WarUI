import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A06-F06',
  'Width, size to content and fixed digits',
  'The field fits its digits or its content.',
  {
    fields: [
      [
        ['label', 'Six digits'],
        ['digits', '6'],
        ['value', '123456'],
      ],
      [
        ['label', 'Fits content'],
        ['width', 'content'],
        ['value', '1234567890'],
      ],
    ],
  },
);
