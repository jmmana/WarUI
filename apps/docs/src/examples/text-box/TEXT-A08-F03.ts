import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F03',
  'Opting out of autofill and history suggestions',
  'autocomplete off asks the browser not to suggest earlier entries.',
  {
    attributes: [['autocomplete', 'off']],
  },
);
