import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F01',
  'Caret placement and movement',
  'setCaret counts typed characters, so the caret never lands inside a literal.',
  {
    fields: [
      [
        ['mask', '(999) 999-9999'],
        ['default-value', '(555) 010-1234'],
      ],
    ],
    buttons: [
      [
        'Caret after 3 digits',
        ([f]) => {
          f!.setCaret(3);
          return `caret=${f!.getSelection().start}`;
        },
      ],
    ],
    check: {
      run: ([f]) => {
        f!.setCaret(3);
        return `caret=${f!.getSelection().start}`;
      },
      expect: 'caret=4',
    },
  },
);
