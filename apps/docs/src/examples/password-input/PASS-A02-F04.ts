import { passwordFieldExample } from '../../lib/password-input-form-example.js';

export default passwordFieldExample(
  'PASS-A02-F04',
  'Minimum and maximum length',
  'Length limits drive validity.',
  [
    ['minlength', '8'],
    ['maxlength', '64'],
  ],
);
