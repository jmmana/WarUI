import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F07',
  'Repeated and sequence detection',
  'Repeated characters and keyboard or alphabet runs are reported.',
  {
    attributes: [
      ['show-rules', true],
      ['check-patterns', true],
    ],
    sample: 'aaa1234',
  },
);
