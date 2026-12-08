import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F08',
  'Locale switching at run time',
  'Change lang and every string updates in place.',
  {
    attributes: [
      ['strength-meter', true],
      ['revealable', true],
      ['lang', 'en'],
    ],
    sample: 'sunshine7',
    setup: ({ field, button }) => {
      button('English', () => (field.lang = 'en'));
      button('Español', () => (field.lang = 'es'));
    },
  },
);
