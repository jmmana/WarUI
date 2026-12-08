import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F15',
  'Forced colours support',
  'In Windows High Contrast the border, focus ring and invalid state use system colours.',
  {
    attributes: [
      ['required', true],
      ['helper-text', 'Enable forced colours in your system or DevTools.'],
    ],
  },
);
