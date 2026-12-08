import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F04',
  'inputmode for virtual keyboards',
  'Choose the virtual keyboard; typed characters are never filtered.',
  {
    controls: [
      choice('mode', 'inputmode', 'numeric', [
        'numeric',
        'decimal',
        'tel',
        'email',
        'none',
      ]),
    ],
    properties: (values) => ({ inputMode: values.mode }),
  },
);
