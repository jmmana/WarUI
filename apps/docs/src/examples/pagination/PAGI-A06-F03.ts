import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F03',
  title: 'Combined change event with reason',
  description: 'war-change fires once with every reason.',
  expected: 'Changing the size from page 5 reports both page and page-size.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['page', '5'],
  ],
  events: ['war-change'],
});
