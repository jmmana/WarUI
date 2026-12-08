import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A01-F05',
  'Minimum length and hints',
  'Nothing is searched until 3 characters are typed; a hint explains it.',
  [
    ['label', 'Search'],
    ['min-length', '3'],
    ['value', 'ab'],
  ],
);
