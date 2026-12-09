import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F02',
  'Accessible name without a visible label',
  'aria-label names the field when no label is shown.',
  {
    attributes: [
      ['label', ''],
      ['aria-label', 'Search projects'],
      ['placeholder', 'Search'],
    ],
  },
);
