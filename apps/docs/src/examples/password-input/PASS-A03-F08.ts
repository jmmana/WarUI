import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F08',
  'Remember me and last used hints',
  'A remember box and the date the account was last used.',
  {
    attributes: [
      ['remember-me', true],
      ['last-used', '2026-03-04'],
    ],
    setup: ({ field, log }) =>
      field.addEventListener('war-remember-change', () =>
        log(`Remember: ${field.remember}`),
      ),
  },
);
