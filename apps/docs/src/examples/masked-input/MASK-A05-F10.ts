import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F10',
  'Grouping with other fields',
  'Card number, expiry and code act as one group with automatic flow and one combined value.',
  {
    wrapper: [
      ['role', 'group'],
      ['aria-label', 'Payment card'],
      ['data-war-segments', true],
    ],
    fields: [
      [
        ['label', 'Card number'],
        ['preset', 'card'],
        ['auto-advance', true],
      ],
      [
        ['label', 'Expiry'],
        ['preset', 'expiry'],
        ['auto-advance', true],
      ],
      [
        ['label', 'Code'],
        ['preset', 'cvc'],
      ],
    ],
    readout: (f) => f.map((x) => x.rawValue).join('|'),
    check: {
      type: '4111111111111111',
      run: (f, lib) => {
        lib.warMaskedInputTestUtils.type(f[1]!, '1240');
      },
      expect: '4111111111111111|1240|',
    },
  },
);
