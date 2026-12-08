import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F06',
  'Inline mask guide and ghost text',
  'Faint text shows what is left to type, aligned with the value and never selectable.',
  {
    fields: [
      [
        ['mask', '99/99/9999'],
        ['ghost', true],
      ],
    ],
    readout: ([f]) => part(f!, 'placeholder'),
    check: { type: '31', expect: '31/__/____' },
  },
);
