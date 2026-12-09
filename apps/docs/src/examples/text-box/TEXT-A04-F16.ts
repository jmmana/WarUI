import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F16',
  'Native Form Participation and Submit Blocking',
  'Submitting an invalid form is blocked; a valid one shows its FormData.',
  {
    attributes: [
      ['required', true],
      ['name', 'nickname'],
    ],
    form: true,
  },
);
