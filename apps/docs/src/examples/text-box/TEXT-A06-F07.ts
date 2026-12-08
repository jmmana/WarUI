import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F07',
  'Unlimited character counter (count only)',
  'Without a limit the counter only shows the count.',
  {
    attributes: [['counter', 'used']],
  },
);
