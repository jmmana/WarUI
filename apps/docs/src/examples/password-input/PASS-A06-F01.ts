import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F01',
  'Design tokens',
  'Shared --war tokens change border, surface and radius.',
  {
    attributes: [
      ['strength-meter', true],
      ['revealable', true],
    ],
    sample: 'sunshine7',
    setup: ({ field }) => {
      field.style.setProperty(
        '--war-color-border',
        'var(--war-color-primary, Highlight)',
      );
      field.style.setProperty('--war-radius-sm', '12px');
    },
  },
);
