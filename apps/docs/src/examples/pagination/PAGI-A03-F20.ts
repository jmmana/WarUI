import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F20',
  title: 'Vertical Orientation',
  description: 'A vertical pager.',
  expected: 'Controls stack in one column.',
  attributes: [
    ['total-items', '95'],
    ['orientation', 'vertical'],
  ],
});
