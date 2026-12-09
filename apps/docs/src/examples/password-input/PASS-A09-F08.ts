import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F08',
  'Empty, loading and invalid data states',
  'Empty, checking and invalid states are all visible.',
  {
    attributes: [
      ['required', true],
      ['strength-meter', true],
    ],
    setup: ({ field, button }) => {
      button('Slow check', () => {
        field.breachCheck = () => new Promise(() => {});
        field.value = 'sample-value';
      });
      button(
        'Show error',
        () => (field.error = 'The server rejected this password'),
      );
    },
  },
);
