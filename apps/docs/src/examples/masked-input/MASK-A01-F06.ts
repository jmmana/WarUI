import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F06',
  'Case and character conversion',
  'Letters are upper-cased and accents removed as they are typed or pasted.',
  {
    fields: [
      [
        ['mask', 'aaaaaaaaaa'],
        ['text-case', 'upper'],
        ['normalize-accents', true],
      ],
    ],
    readout: state,
    check: { type: 'josé', expect: 'value=JOSE' },
  },
);
