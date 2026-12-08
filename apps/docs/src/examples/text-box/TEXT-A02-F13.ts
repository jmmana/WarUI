import { check } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F13',
  'Full-Width and Fixed-Width Sizing',
  'Full width makes the field fill its container.',
  {
    controls: [check('full', 'Full width', true)],
    properties: (values) => ({ fullWidth: values.full }),
  },
);
