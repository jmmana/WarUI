import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F05',
  'Bidi isolation',
  'The affix and counter keep their order inside RTL text.',
  {
    attributes: [
      ['dir', 'rtl'],
      ['prefix-text', '+57 (1)'],
      ['suffix-text', 'km/h'],
      ['counter', 'used'],
      ['maxlength', '20'],
      ['label', '\u0627\u0644\u0642\u064a\u0645\u0629'],
    ],
  },
);
