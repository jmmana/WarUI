import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F04',
  'Density and size scales',
  'Density and size scales change spacing and font, inherited from a parent.',
  {
    fields: [
      [
        ['label', 'Inherited compact small'],
        ['mask', '999'],
      ],
    ],
    wrapper: [
      ['data-war-density', 'compact'],
      ['data-war-size', 'sm'],
    ],
    readout: ([f]) => `${f!.density} ${f!.size}`,
    check: { expect: 'compact sm' },
  },
);
