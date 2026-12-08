import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F21',
  'Masks in RTL pages',
  'The page is RTL while the masked digits keep their left to right order.',
  {
    attributes: [
      ['dir', 'rtl'],
      ['label', '\u0627\u0644\u0647\u0627\u062a\u0641'],
      ['mask', '(99) 9999'],
    ],
  },
);
