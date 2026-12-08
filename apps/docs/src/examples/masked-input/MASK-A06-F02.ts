import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F02',
  'Change, input and complete events',
  'Input, change, complete and reject events carry the masked, raw and typed values, in that order.',
  {
    fields: [[['mask', '99-99']]],
    readout: ([f]) =>
      f!.eventLog
        .filter((e) => e !== 'war-length-change')
        .slice(-4)
        .join(' '),
    check: { type: '1234', expect: /war-input war-value-change war-complete/ },
  },
);
