import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F11',
  'Adornment keyboard shortcuts',
  'Escape clears, Enter searches, Tab reaches each button.',
  {
    attributes: [
      ['type', 'search'],
      ['searchable', true],
      ['clearable', true],
      ['escape-clears', true],
      ['default-value', 'query'],
    ],
  },
);
