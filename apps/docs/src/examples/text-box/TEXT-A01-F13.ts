import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F13',
  'Required state with native validity',
  'Submitting an empty field is blocked and shows the message.',
  {
    attributes: [
      ['required', true],
      ['name', 'nick'],
    ],
    form: true,
  },
);
