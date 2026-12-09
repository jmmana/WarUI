import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F08',
  'Colour scales and categorical palettes',
  'Weak, fair and strong each have a meter colour variable.',
  {
    attributes: [
      ['strength-meter', true],
      ['revealable', true],
    ],
    sample: 'sunshine7',
    setup: ({ field }) => {
      field.style.setProperty(
        '--war-password-strength-weak',
        'var(--war-color-on-surface, CanvasText)',
      );
      field.style.setProperty(
        '--war-password-strength-fair',
        'var(--war-color-primary, Highlight)',
      );
      field.style.setProperty(
        '--war-password-strength-strong',
        'var(--war-color-primary, Highlight)',
      );
    },
  },
);
