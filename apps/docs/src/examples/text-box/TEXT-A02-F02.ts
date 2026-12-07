import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F02',
  'Placeholder as a hint',
  'The placeholder disappears when you type and never replaces the label.',
  { attributes: [['placeholder', 'e.g. Ada Lovelace']] },
);
