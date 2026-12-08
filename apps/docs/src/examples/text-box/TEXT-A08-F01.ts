import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F01',
  'Native autocomplete passthrough',
  'The token is applied to the native input for browser autofill.',
  {
    controls: [
      choice('token', 'autocomplete', 'name', ['name', 'email', 'off']),
    ],
    properties: (values) => ({ autocomplete: values.token }),
  },
);
