import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F04',
  title: 'Mini / Mobile Variant',
  description: 'The smallest pager, for phones.',
  expected: 'Two small arrows; touch screens enlarge them to 44px.',
  attributes: [
    ['total-items', '95'],
    ['variant', 'mini'],
    ['size', 'sm'],
  ],
});
