import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F06',
  'Spellcheck control',
  'Spellcheck is switched off so codes are not underlined.',
  {
    attributes: [
      ['spellcheck', 'false'],
      ['default-value', 'xkcd42'],
    ],
  },
);
