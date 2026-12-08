import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A13-F02',
  'Native Form Participation and FormData',
  'The field submits under its name and resets with the form.',
  {
    attributes: [
      ['name', 'nickname'],
      ['default-value', 'Guest'],
    ],
    form: true,
  },
);
