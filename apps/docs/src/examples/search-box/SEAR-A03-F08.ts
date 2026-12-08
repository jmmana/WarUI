import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A03-F08',
  'Operators and advanced syntax',
  'Operators are parsed: "phrase", -exclude, field:value.',
  [
    ['label', 'Search'],
    ['value', "report -draft owner:ana 'q3 plan'"],
  ],
  { log: 'war-search' },
);
