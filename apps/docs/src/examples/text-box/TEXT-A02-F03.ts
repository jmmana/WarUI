import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F03',
  'Helper text linked by aria-describedby',
  'Screen readers announce the helper text with the field.',
  { attributes: [['helper-text', 'Shown on your public profile.']] },
);
