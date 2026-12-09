import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F18',
  'Adornment size tokens',
  'The --war-textbox-adornment-size token grows every action.',
  {
    attributes: [
      ['clearable', true],
      ['default-value', 'Big targets'],
      ['style', '--war-textbox-adornment-size: 2.5rem'],
    ],
  },
);
