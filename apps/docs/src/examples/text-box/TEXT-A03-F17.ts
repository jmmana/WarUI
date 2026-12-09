import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F17',
  'Disabled and read-only adornment behaviour',
  'Read-only hides the clear button and disabled blocks every action.',
  {
    controls: [
      choice('state', 'State', 'readonly', ['none', 'readonly', 'disabled']),
    ],
    attributes: [
      ['clearable', true],
      ['copyable', true],
      ['default-value', 'Locked'],
    ],
    properties: (values) => ({
      readonly: values.state === 'readonly',
      disabled: values.state === 'disabled',
    }),
  },
);
