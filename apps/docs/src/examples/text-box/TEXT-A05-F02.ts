import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F02',
  'Mask placeholder character and visibility',
  'An empty masked field shows its pattern as a placeholder.',
  {
    attributes: [['mask', '99/99/9999']],
  },
);
