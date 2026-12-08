import { passwordFieldExample } from '../../lib/password-input-form-example.js';

export default passwordFieldExample(
  'PASS-A03-F03',
  'Password manager compatibility',
  'A native password field with name and autocomplete.',
  [
    ['name', 'password'],
    ['autocomplete', 'new-password'],
  ],
);
