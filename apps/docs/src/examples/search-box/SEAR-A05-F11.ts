import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A05-F11',
  'Undo and query history stepping',
  'Alt + Arrow Up/Down steps through earlier queries.',
  [
    ['label', 'Search'],
    ['value', ''],
  ],
  { log: 'war-search' },
);
