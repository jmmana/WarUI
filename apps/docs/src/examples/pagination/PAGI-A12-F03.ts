import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F03',
  title: 'Out-of-range page clamping and correction event',
  description: 'A page past the end is clamped and reported.',
  expected: 'Setting page 500 corrects it to 10.',
  attributes: [
    ['total-items', '95'],
    ['clamp-policy', 'clamp-and-emit'],
  ],
  events: ['war-page-corrected'],
  setup({ element, button }) {
    button('page = 500', () => {
      element.page = 500;
    });
  },
});
