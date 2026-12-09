import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F08',
  'Search trigger',
  'The magnifier and Enter emit war-search with the text.',
  {
    attributes: [
      ['type', 'search'],
      ['searchable', true],
    ],
  },
);
