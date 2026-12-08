import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F07',
  'Date mask with real-date validation',
  '31/02/2026 is rejected, 28/02/2026 is accepted.',
  {
    attributes: [
      ['mask-type', 'date'],
      ['lang', 'es'],
    ],
  },
);
