import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F10',
  'Validation status icons',
  'Leave the field: a check mark shows when valid, a warning sign when not.',
  {
    attributes: [
      ['status-icons', true],
      ['required', true],
      ['minlength', '3'],
    ],
  },
);
