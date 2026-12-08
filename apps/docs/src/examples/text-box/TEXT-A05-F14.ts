import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F14',
  'Paste sanitisation',
  'Paste several lines or hidden characters: one clean line arrives.',
  { attributes: [['clean-paste', true]] },
);
