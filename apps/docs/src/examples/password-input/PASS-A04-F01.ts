import { passwordFieldExample } from '../../lib/password-input-form-example.js';

export default passwordFieldExample(
  'PASS-A04-F01',
  'Required and validity states',
  'An empty required field is invalid.',
  [['required', true]],
);
