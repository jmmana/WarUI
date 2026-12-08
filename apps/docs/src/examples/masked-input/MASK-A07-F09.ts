import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F09',
  'High contrast and forced colours',
  'The high-contrast theme and forced colours keep borders, boxes and focus visible.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['layout', 'boxes'],
        ['theme', 'high-contrast'],
      ],
    ],
    readout: ([f]) => f!.theme,
    check: { expect: 'high-contrast' },
  },
);
