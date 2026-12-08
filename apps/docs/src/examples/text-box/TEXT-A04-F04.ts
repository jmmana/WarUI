import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F04',
  'Type-Based Validation (email, url, tel, number)',
  'The email type rejects text that is not an address.',
  {
    controls: [choice('kind', 'Type', 'email', ['email', 'url', 'tel'])],
    attributes: [['default-value', 'nope']],
    properties: (values) => ({ type: values.kind }),
  },
);
