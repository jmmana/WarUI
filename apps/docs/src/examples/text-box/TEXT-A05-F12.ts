import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F12',
  'Whitespace trimming policies',
  'Pick whether spaces are removed at the edges when typing or when leaving the field.',
  {
    controls: [choice('policy', 'Trim', 'blur', ['none', 'blur', 'input'])],
    properties: (values) => ({ trim: values.policy }),
  },
);
