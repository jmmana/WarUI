import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F04',
  'Required state with aria-required and visible indicator',
  'The input is required natively and the label shows the asterisk.',
  {
    attributes: [['required', true]],
  },
);
