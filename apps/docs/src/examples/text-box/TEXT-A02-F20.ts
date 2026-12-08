import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F20',
  'RTL and Localised Indicators',
  'In a right-to-left page the label, indicator and text align to the right.',
  {
    attributes: [
      ['dir', 'rtl'],
      ['required', true],
      ['default-value', 'مرحبا'],
    ],
  },
);
