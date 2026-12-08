import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F02',
  'Passphrase generator',
  'Generates random words joined by hyphens.',
  {
    attributes: [
      ['generator', 'passphrase'],
      ['generator-length', '4'],
      ['revealable', true],
    ],
  },
);
