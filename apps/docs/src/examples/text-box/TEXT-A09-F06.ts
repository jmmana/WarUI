import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F06',
  'Error message linkage with aria-errormessage and describedby fallback',
  'The input is marked invalid and points at the error element.',
  {
    attributes: [['error-text', 'This name is not available.']],
  },
);
