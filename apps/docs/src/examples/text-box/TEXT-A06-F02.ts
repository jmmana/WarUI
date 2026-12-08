import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F02',
  'Paste and drop are truncated',
  'Paste a long text: only 10 whole graphemes stay.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '10'],
    ],
  },
);
