import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F08',
  'Group colour palettes',
  'Each group of boxes takes a colour of a colour-blind safe palette.',
  {
    fields: [
      [
        ['mask', '999-999-999-999'],
        ['layout', 'boxes'],
      ],
    ],
    controls: [
      {
        name: 'palette',
        label: 'Palette',
        type: 'select',
        default: 'categorical',
        options: ['categorical', 'sequential', 'diverging'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ palette: v['palette'] as 'categorical' }),
    readout: ([f]) => `palette ${f!.palette}`,
    check: { expect: 'palette categorical' },
  },
);
