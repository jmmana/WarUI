import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F06',
  'Escaped literals',
  'A backslash makes 9 a fixed character of the prefix instead of a token.',
  { attributes: [['mask', '+\\9 999']] },
);
