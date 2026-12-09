import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F04',
  'Over-limit warning message in soft mode',
  'Leave the field while over the limit to read the message.',
  {
    attributes: [
      ['maxlength', '10'],
      ['max-length-mode', 'flag'],
      ['default-value', 'This is far over'],
    ],
  },
);
