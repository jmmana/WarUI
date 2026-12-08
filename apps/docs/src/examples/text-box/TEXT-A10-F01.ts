import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F01',
  'Basic RTL direction',
  'The text, label and adornments follow the right-to-left direction.',
  {
    attributes: [
      ['dir', 'rtl'],
      ['default-value', 'مرحبا'],
      ['prefix-text', '@'],
    ],
  },
);
