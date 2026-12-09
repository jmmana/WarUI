import { maskedDemo, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F05',
  'Segmented and box-per-character layout',
  'The same field drawn as one box per character, with paste and caret working as usual.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['layout', 'boxes'],
      ],
    ],
    controls: [
      {
        name: 'layout',
        label: 'Layout',
        type: 'select',
        default: 'boxes',
        options: ['boxes', 'segments'].map((v) => ({ value: v, label: v })),
      },
    ],
    props: (v) => ({ layout: String(v['layout']) as 'boxes' }),
    readout: ([f]) =>
      `boxes=${root(f!).querySelectorAll('.cell').length} value=${f!.value}`,
    check: { type: '123456', expect: 'boxes=7 value=123-456' },
  },
);
