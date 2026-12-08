import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F03',
  'Payment card numbers',
  'The brand is detected while typing, the grouping follows it and the check digit is validated.',
  {
    fields: [[['preset', 'card']]],
    readout: ([f]) => `brand=${f!.brand} value=${f!.value} ${f!.errors.join()}`,
    check: {
      type: '378282246310005',
      expect: 'brand=amex value=3782 822463 10005',
    },
  },
);
