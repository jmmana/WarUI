import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F10',
  'Show requirements on focus',
  'Focus the field to see the requirements.',
  {
    attributes: [
      ['rules-on-focus', true],
      ['minlength', '8'],
      ['require-classes', 'number'],
    ],
  },
);
