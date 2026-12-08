import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F01',
  'Native form participation',
  'Name, submit, reset and constraint validation work as on a native input; here the form receives the raw digits.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['name', 'code'],
        ['submit-value', 'raw'],
        ['required', true],
      ],
    ],
    form: true,
    check: {
      type: '123456',
      run: ([f]) => `raw=${f!.rawValue} submit=${f!.submitValue}`,
      expect: 'raw=123456 submit=raw',
    },
  },
);
