import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F09',
  'Entropy and crack-time estimate',
  'Shows estimated bits and an offline crack time.',
  {
    attributes: [
      ['show-estimate', true],
      ['revealable', true],
    ],
    sample: 'blue-kettle',
  },
);
