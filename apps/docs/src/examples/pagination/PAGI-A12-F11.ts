import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F11',
  title: 'Unknown or estimated totals',
  description: 'Unknown totals say "of many"; estimates are labelled.',
  expected: 'Report an estimate to see "about".',
  attributes: [
    ['has-more', true],
    ['show-info', true],
  ],
  setup({ element, button }) {
    button('Estimate 5000', () => {
      element.totalItems = 5000;
      element.totalMode = 'approximate';
    });
  },
});
