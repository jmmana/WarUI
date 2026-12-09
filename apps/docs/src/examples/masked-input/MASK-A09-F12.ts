import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F12',
  'Vertical label writing mode',
  'The label and hint run vertically without clipping; the field stays level.',
  {
    fields: [
      [
        ['mask', '999-9999'],
        ['label', '郵便番号'],
        ['lang', 'ja'],
      ],
    ],
    controls: [
      {
        name: 'mode',
        label: 'Writing mode',
        type: 'select',
        default: 'vertical-rl',
        options: ['vertical-rl', 'vertical-lr'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ labelWritingMode: v['mode'] as 'vertical-rl' }),
    readout: ([f]) => `label ${f!.labelWritingMode}`,
    check: { expect: 'label vertical-rl' },
  },
);
