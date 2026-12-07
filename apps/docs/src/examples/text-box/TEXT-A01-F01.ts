import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F01',
  'Uncontrolled value with defaultValue',
  'The field starts with Guest and keeps what you type without host state.',
  { attributes: [['default-value', 'Guest']] },
);
