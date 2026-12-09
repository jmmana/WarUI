import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F03',
  'High-contrast theme',
  'data-war-theme="high-contrast" thickens borders.',
  {
    attributes: [
      ['revealable', true],
      ['strength-meter', true],
    ],
    sample: 'sunshine7',
    setup: ({ target }) => {
      target.dataset.warTheme = 'high-contrast';
    },
  },
);
