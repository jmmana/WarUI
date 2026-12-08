import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A03-F06',
  'Read-only, disabled and plaintext modes',
  'Editing is blocked.',
  {
    fields: [
      [
        ['label', 'Read-only'],
        ['value', '7'],
        ['readonly', true],
      ],
      [
        ['label', 'Disabled'],
        ['value', '7'],
        ['disabled', true],
      ],
      [
        ['label', 'Plaintext'],
        ['value', '7'],
        ['plaintext', true],
      ],
    ],
  },
);
