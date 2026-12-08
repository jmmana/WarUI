import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F01',
  'Basic pattern mask with built-in tokens',
  'Digits are formatted as a phone number while you type; 9 is a digit, a a letter and * either.',
  {
    attributes: [['mask', '(99) 9999-9999']],
  },
);
