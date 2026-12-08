import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F15',
  'Password manager compatibility',
  'The field announces itself as the current password to a manager.',
  {
    attributes: [
      ['type', 'password'],
      ['autocomplete', 'current-password'],
      ['name', 'password'],
    ],
  },
);
