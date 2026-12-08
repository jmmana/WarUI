import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F04',
  'Required Indicator',
  'A required field shows an asterisk next to the label and sets native required.',
  {
    attributes: [['required', true]],
  },
);
