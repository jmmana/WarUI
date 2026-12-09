import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F03',
  title: "Compact 'Page X of Y' Variant",
  description: 'Previous, "Page X of Y", Next.',
  expected: 'The summary follows the page.',
  attributes: [
    ['total-items', '95'],
    ['variant', 'compact'],
  ],
});
