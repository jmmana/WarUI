import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F12',
  title: 'Compact Notation for Large Totals',
  description:
    'Large totals use compact notation with the exact value in a tooltip.',
  expected: 'The total reads about "1.2M"; hovering shows 1,234,567.',
  attributes: [
    ['total-items', '1234567'],
    ['show-info', true],
    ['number-notation', 'compact'],
  ],
});
