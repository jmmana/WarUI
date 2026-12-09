import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F11',
  'Deterministic output and fake time',
  'A fixed clock and locale make time based behaviour repeatable.',
  {
    fields: [
      [
        ['preset', 'expiry'],
        ['lang', 'en-US'],
      ],
    ],
    props: () => ({ clock: () => Date.UTC(2030, 5, 15) }),
    readout: ([f]) => `${f!.value} ${f!.errors.join() || 'ok'}`,
    check: { type: '0530', expect: '05/30 The card has expired' },
  },
);
