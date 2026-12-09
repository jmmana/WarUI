import { passwordFieldExample } from '../../lib/password-input-form-example.js';

export default passwordFieldExample(
  'PASS-A06-F05',
  'Exposed parts',
  'Parts include label, input, hint and error.',
  [
    ['revealable', true],
    ['hint', 'Styled with ::part'],
    ['error', 'Example error'],
  ],
);
