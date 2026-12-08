import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F05',
  'Character class requirements',
  'require-classes asks for lowercase, uppercase, number and symbol characters.',
  {
    attributes: [
      ['show-rules', true],
      ['require-classes', 'lower upper number symbol'],
    ],
    sample: 'abc',
  },
);
