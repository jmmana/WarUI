import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F09',
  'Visually hidden label',
  'The label is not painted but still names the input.',
  {
    attributes: [
      ['label-placement', 'hidden'],
      ['placeholder', 'Search'],
    ],
  },
);
