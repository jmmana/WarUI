import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F09',
  'Forgot password link',
  'forgot-href adds a recovery link.',
  {
    attributes: [['forgot-href', '#recover']],
  },
);
