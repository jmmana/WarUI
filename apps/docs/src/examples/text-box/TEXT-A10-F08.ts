import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F08',
  'Validation waits for composition',
  'No error flashes while composing.',
  {
    attributes: [
      ['validation-trigger', 'input'],
      ['minlength', '4'],
    ],
  },
);
