import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F12',
  'Disabled state',
  'A disabled field leaves the tab order and the submitted data.',
  {
    attributes: [
      ['disabled', true],
      ['name', 'nick'],
    ],
    form: true,
  },
);
