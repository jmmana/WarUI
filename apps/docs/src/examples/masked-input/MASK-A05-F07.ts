import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F07',
  'Monospace and alignment options',
  'Monospace tabular digits with start, centre or end alignment.',
  {
    fields: [
      [
        ['preset', 'currency'],
        ['align', 'end'],
        ['tabular-nums', true],
      ],
    ],
    controls: [
      {
        name: 'align',
        label: 'Align',
        type: 'select',
        default: 'end',
        options: ['end', 'start', 'center'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ align: String(v['align']) as 'end' }),
    readout: ([f]) => `${f!.align} ${f!.tabularNums}`,
    check: { expect: 'end true' },
  },
);
