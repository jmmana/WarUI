import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F06',
  'Item-level semantics',
  'segments() names each position with its value, position and state.',
  {
    fields: [[['mask', '99-99']]],
    readout: ([f]) =>
      f!
        .segments()
        .map(
          (s) =>
            `${s.name} ${s.position} of ${s.setSize}: ${s.value || 'blank'} (${s.state})`,
        )
        .join('\n'),
    check: { type: '12', expect: 'digit 3 of 4: blank (current)' },
  },
);
