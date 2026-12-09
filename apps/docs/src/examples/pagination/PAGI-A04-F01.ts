import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F01',
  title: 'Basic rows-per-page selector',
  description: 'A rows-per-page selector next to the pager.',
  expected: 'Choosing 20 gives 5 pages and emits one size change.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
  ],
  events: ['war-page-size-change'],
});
