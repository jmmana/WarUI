import { passwordFieldExample } from '../../lib/password-input-form-example.js';

export default passwordFieldExample(
  'PASS-A04-F03',
  'Error and helper messages',
  'Messages are linked to the field.',
  [
    ['hint', 'Use a long phrase'],
    ['error', 'Password rejected'],
  ],
);
