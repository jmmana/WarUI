import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F18',
  'Vertical writing mode',
  'The field lays out top to bottom in vertical-rl.',
  {
    attributes: [
      ['label', '\u540d\u524d'],
      ['default-value', '\u7e26\u66f8\u304d'],
      ['style', 'writing-mode: vertical-rl; height: 14rem'],
    ],
  },
);
