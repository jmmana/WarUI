import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F05',
  'Selection and select all',
  'Select all and type to replace; copying gives the raw characters when copy-policy is raw.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['default-value', '123-456'],
        ['copy-policy', 'raw'],
      ],
    ],
    buttons: [['Select all', ([f]) => f!.select()]],
    readout: state,
    check: {
      run: ([f], lib) => {
        f!.select();
        lib.warMaskedInputTestUtils.type(f!, '7');
      },
      expect: 'value=7 raw=7',
    },
  },
);
