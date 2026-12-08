import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F02',
  'Min and max length',
  'Between 2 and 8 user perceived characters; an emoji counts as one.',
  {
    controls: [choice('mode', 'Max length mode', 'block', ['block', 'flag'])],
    attributes: [
      ['minlength', '2'],
      ['maxlength', '8'],
    ],
    properties: (values) => ({ maxLengthMode: values.mode }),
  },
);
