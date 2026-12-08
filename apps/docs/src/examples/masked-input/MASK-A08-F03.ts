import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F03',
  'High-contrast theme',
  'A dedicated high-contrast theme with strong borders and thick focus ring.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['theme', 'high-contrast'],
        ['status-icons', true],
      ],
    ],
    readout: ([f]) => f!.theme,
    check: { expect: 'high-contrast' },
  },
);
