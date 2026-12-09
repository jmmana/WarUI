import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F13',
  'Localised counter',
  'Arabic digits and plural-aware announcements.',
  {
    attributes: [
      ['lang', 'ar-EG'],
      ['counter', 'used'],
      ['maxlength', '20'],
      ['localized-counter', true],
    ],
  },
);
