import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F05',
  'Bank accounts and IBAN',
  'The IBAN is grouped in fours, upper-cased and checked with mod 97.',
  {
    fields: [[['preset', 'iban']]],
    readout: ([f]) =>
      `value=${f!.value} ok=${f!.maskComplete && f!.errors.length === 0}`,
    check: {
      type: 'gb82west12345698765432',
      expect: 'value=GB82 WEST 1234 5698 7654 32 ok=true',
    },
  },
);
