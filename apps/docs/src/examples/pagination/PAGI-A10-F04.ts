import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F04',
  title: 'High-Contrast Theme and Forced Colours',
  description: 'A high-contrast theme and forced-colors support.',
  expected: 'Thick system-colour borders; the current page is highlighted.',
  attributes: [
    ['total-items', '95'],
    ['theme', 'high-contrast'],
  ],
});
