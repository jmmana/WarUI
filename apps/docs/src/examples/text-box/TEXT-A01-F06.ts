import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F06',
  'Password type',
  'Characters are masked; the value is still the real text.',
  {
    attributes: [['type', 'password']],
  },
);
