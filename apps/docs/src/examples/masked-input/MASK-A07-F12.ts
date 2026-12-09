import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F12',
  'Descriptions of change over time',
  'The last change can be read in words on demand.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['undo-group-ms', '0'],
      ],
    ],
    readout: ([f]) => f!.describeChanges(),
    check: { type: '1234', expect: 'Added -4 at position 4' },
  },
);
