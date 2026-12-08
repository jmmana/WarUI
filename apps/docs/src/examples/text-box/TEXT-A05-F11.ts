import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F11',
  'Case transformation',
  'Typed text is converted to upper or lower case as you type.',
  {
    controls: [choice('mode', 'Case', 'upper', ['none', 'upper', 'lower'])],
    properties: (values) => ({ textCase: values.mode }),
  },
);
