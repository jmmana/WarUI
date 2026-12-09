import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F11',
  'Deterministic output and fake time',
  'Inject random and clock to get the same output every run.',
  {
    attributes: [
      ['generator', 'password'],
      ['revealable', true],
    ],
    properties: {
      random: () => 0,
      clock: () => Date.UTC(2026, 0, 1),
      lockedUntil: Date.UTC(2026, 0, 1, 12),
    },
  },
);
