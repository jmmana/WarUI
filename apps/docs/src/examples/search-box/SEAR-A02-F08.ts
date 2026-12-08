import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A02-F08',
  'Rich suggestion templates',
  'Suggestions can show a detail column and a custom template.',
  [
    ['label', 'Search'],
    [
      'suggestions',
      'Ana P\u00e9rez|People|Design; Anchor|Things|Hardware; \u00c1ngel|People|Sales; Apple|Things|Fruit',
    ],
    ['value', 'an'],
  ],
  { template: true },
);
