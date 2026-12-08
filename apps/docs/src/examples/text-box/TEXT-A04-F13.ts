import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F13',
  'Validity Events',
  'The readout shows war-validation-change with the invalid state and message.',
  {
    attributes: [
      ['required', true],
      ['minlength', '3'],
      ['default-value', 'ab'],
    ],
  },
);
