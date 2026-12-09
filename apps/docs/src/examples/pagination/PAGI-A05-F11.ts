import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F11',
  title: 'Partial Last Page & Out-of-Range Clamping',
  description: 'The last page may be partial and requests past it are clamped.',
  expected: 'Page 99 is corrected to 10 and reads "91–95 of 95".',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['page', '99'],
    ['clamp-policy', 'clamp-and-emit'],
  ],
  events: ['war-page-corrected'],
});
