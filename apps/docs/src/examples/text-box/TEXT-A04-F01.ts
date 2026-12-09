import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F01',
  'Required Field Validation',
  'Leave the field empty and blur it to see the required message.',
  {
    attributes: [['required', true]],
  },
);
