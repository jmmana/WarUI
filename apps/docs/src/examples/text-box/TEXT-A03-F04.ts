import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F04',
  'Click an adornment area to focus',
  'Clicking the prefix or suffix text focuses the input.',
  {
    attributes: [
      ['prefix-text', 'https://'],
      ['suffix-text', '.example.com'],
    ],
  },
);
