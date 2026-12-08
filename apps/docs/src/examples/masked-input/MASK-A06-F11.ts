import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F11',
  'Analytics-free interaction hooks',
  'Plain events and counters let the host measure; the library sends nothing.',
  {
    fields: [[['mask', '99']]],
    readout: ([f]) => JSON.stringify(f!.getStats()),
    check: { type: '1x2', expect: '"complete":1,"reject":1' },
  },
);
