import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F04',
  'Card expiry and security code',
  'The month stays within 01-12, past dates are refused and the code length follows the card brand.',
  {
    fields: [
      [
        ['label', 'Expiry'],
        ['preset', 'expiry'],
      ],
      [
        ['label', 'Security code'],
        ['preset', 'cvc'],
      ],
    ],
    readout: ([f]) => `value=${f!.value} ${f!.errors.join()}`,
    check: {
      type: '120',
      run: ([f], lib) => {
        lib.warMaskedInputTestUtils.type(f!, '1');
      },
      expect: 'The card has expired',
    },
  },
);
