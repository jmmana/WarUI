import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F21',
  'Form validation integration for length limits',
  'A form refuses to submit while the text is over the limit.',
  {
    attributes: [
      ['maxlength', '5'],
      ['max-length-mode', 'flag'],
      ['counter', 'used'],
      ['name', 'short'],
      ['default-value', 'too long'],
    ],
    form: true,
  },
);
