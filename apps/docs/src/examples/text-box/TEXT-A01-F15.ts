import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F15',
  'Name and native form submission',
  'Submit to see the FormData entry; reset restores the default.',
  {
    attributes: [
      ['name', 'nick'],
      ['default-value', 'ada'],
    ],
    form: true,
  },
);
