import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A05-F05',
  'Data as text alternative',
  'The meter has a value text and visible words, not only colour.',
  {
    attributes: [
      ['strength-meter', true],
      ['show-estimate', true],
    ],
    sample: 'blue-kettle',
  },
);
