import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F07',
  'Search type and search event',
  'Press Enter to emit war-search with the query, shown in the readout.',
  {
    attributes: [
      ['type', 'search'],
      ['default-value', 'warui'],
    ],
  },
);
