import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F09',
  'Number ranges inside masks',
  'Hours stop at 23 and minutes at 59; a digit that cannot start a number is padded with zero.',
  {
    fields: [[['mask', '<hh>:<mm>']]],
    props: () => ({
      blocks: {
        hh: { range: [0, 23], label: 'hour' },
        mm: { range: [0, 59], label: 'minute' },
      },
    }),
    readout: state,
    check: { type: '930', expect: 'value=09:30' },
  },
);
