import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F05',
  'Native type switcher',
  'Switch the native type; the text is kept and mobile keyboards follow the type.',
  {
    controls: [
      choice('type', 'Type', 'email', [
        'text',
        'email',
        'url',
        'tel',
        'search',
      ]),
    ],
    properties: (values) => ({ type: values.type }),
  },
);
