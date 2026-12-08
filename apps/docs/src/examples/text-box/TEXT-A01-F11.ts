import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F11',
  'Readonly state',
  'The text can be focused, selected and submitted, but not edited.',
  {
    attributes: [
      ['readonly', true],
      ['default-value', 'INV-0042'],
    ],
    form: true,
  },
);
