import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F13',
  title: 'Approximate Totals',
  description: 'Estimated totals are worded as estimates.',
  expected: 'The buttons switch between "about 12,000" and "12,000+".',
  attributes: [
    ['total-items', '12000'],
    ['show-info', true],
    ['total-mode', 'approximate'],
  ],
  setup({ element, button }) {
    for (const mode of ['approximate', 'lower-bound', 'exact'])
      button(mode, () => {
        element.totalMode = mode;
      });
  },
});
