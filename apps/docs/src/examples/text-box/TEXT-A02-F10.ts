import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F10',
  'Size Scale xs to xl',
  'The control height and font grow from xs to xl.',
  {
    controls: [choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl'])],
    properties: (values) => ({ size: values.size }),
  },
);
