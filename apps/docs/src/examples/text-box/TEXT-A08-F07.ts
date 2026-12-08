import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F07',
  'Autocapitalize and autocorrect control',
  'Each word starts in capitals on a touch keyboard.',
  {
    attributes: [['autocapitalize', 'words']],
  },
);
