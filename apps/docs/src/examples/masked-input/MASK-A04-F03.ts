import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F03',
  'Success and checking indicators',
  'A tick or a warning symbol sits in the field, so validity does not rely on colour.',
  {
    fields: [
      [
        ['preset', 'card'],
        ['status-icons', true],
      ],
    ],
    readout: ([f]) => `icon=${part(f!, 'status-icon')}`,
    check: {
      type: '4111111111111111',
      run: async ([f]) => {
        f!.touched = true;
        await f!.updateComplete;
        return `icon=${part(f!, 'status-icon')}`;
      },
      expect: 'icon=✓',
    },
  },
);
