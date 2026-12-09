import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F17',
  title: 'URL query-string synchronisation',
  description: 'Page and size are mirrored in the query string.',
  expected: 'Watch the address bar; Back restores the previous page.',
  attributes: [
    ['total-items', '95'],
    ['url-sync', true],
    ['page-param', 'demoPage'],
    ['page-size-param', 'demoSize'],
    ['url-history', 'push'],
    ['show-page-size-selector', true],
  ],
  events: ['war-change'],
});
