import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F19',
  'Reset behaviour with native and programmatic reset',
  'Reset returns the field to its default value; so does clear for an empty one.',
  {
    attributes: [['default-value', 'Guest']],
    form: true,
  },
);
