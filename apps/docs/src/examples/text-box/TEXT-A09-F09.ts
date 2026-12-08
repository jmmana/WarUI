import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F09',
  'Accessible names for adornment buttons',
  'Each action is a real button with a localised name.',
  {
    attributes: [
      ['clearable', true],
      ['copyable', true],
      ['default-value', 'Buttons'],
    ],
  },
);
