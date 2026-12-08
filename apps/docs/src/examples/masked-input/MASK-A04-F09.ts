import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F09',
  'Rate limits and lockout cues',
  'The host locks the field after too many attempts; a countdown is shown and the field is read only until it ends.',
  {
    fields: [[['mask', '999999']]],
    buttons: [
      [
        'Lock for 10 seconds',
        ([f]) => {
          f!.lockedUntil = Date.now() + 10000;
        },
      ],
    ],
    readout: ([f]) => `readonly=${f!.readonly} ${part(f!, 'lock')}`,
    check: {
      run: async ([f]) => {
        f!.lockedUntil = Date.now() + 10000;
        await f!.updateComplete;
        await f!.updateComplete;
        return `readonly=${f!.readonly} ${part(f!, 'lock')}`;
      },
      expect: /readonly=true Locked\. Try again in 10 seconds/,
    },
  },
);
