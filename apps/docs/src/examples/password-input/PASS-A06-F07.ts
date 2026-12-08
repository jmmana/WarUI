import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F07',
  'Brand theming kit',
  '--war-password-* variables set radius, padding, gap and width.',
  {
    attributes: [
      ['strength-meter', true],
      ['revealable', true],
    ],
    sample: 'sunshine7',
    setup: ({ field }) => {
      field.style.setProperty('--war-password-radius', '999px');
      field.style.setProperty('--war-password-padding', '0.6em 1em');
      field.style.setProperty('--war-password-gap', '12px');
      field.style.setProperty('--war-password-width', '24em');
    },
  },
);
