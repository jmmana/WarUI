import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F05',
  'Optional mask segments',
  'A ZIP code is complete with 5 digits; the 4 digit extension is optional.',
  { attributes: [['mask', '99999[-9999]']] },
);
