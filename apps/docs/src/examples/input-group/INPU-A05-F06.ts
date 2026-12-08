import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F06',
  'Tags inside the input',
  'Enter or a separator turns text into a removable chip.',
  {
    attributes: [
      ['label', 'Tags'],
      ['pattern', 'tags'],
      ['max-tags', '4'],
    ],
  },
);
