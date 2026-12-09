import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F11',
  'Pseudo-locale layout testing',
  'pseudoLocale lengthens and brackets the hint to reveal clipping.',
  {
    fields: [
      [
        ['mask', '99-99'],
        ['describe', true],
      ],
    ],
    controls: [
      {
        name: 'pseudo',
        label: 'Pseudo-locale',
        type: 'boolean',
        default: true,
      },
    ],
    props: (v) => ({ pseudoLocale: Boolean(v['pseudo']) }),
    readout: ([f]) => part(f!, 'format-hint'),
    check: { expect: /\[.*\]/ },
  },
);
