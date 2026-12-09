import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F01',
  title: 'Default Range Summary Text',
  description: 'The summary shows the visible items and the total.',
  expected: 'Page 1 reads "1–10 of 95"; moving pages updates it.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  events: ['war-range-change'],
});
