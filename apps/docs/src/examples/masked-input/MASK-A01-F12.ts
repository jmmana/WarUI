import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F12',
  'Pattern language documentation helper',
  'The mask is explained in plain words with an example, and the explanation follows the mask.',
  {
    fields: [
      [
        ['mask', 'aa-9999'],
        ['describe', true],
      ],
    ],
    controls: [
      {
        name: 'mask',
        label: 'Mask',
        type: 'select',
        default: 'aa-9999',
        options: ['aa-9999', '999.999', '99/99'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ mask: String(v['mask']) }),
    readout: ([f]) => f!.describeMask(),
    check: { expect: '2 letters, then "-", then 4 digits' },
  },
);
