import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F18',
  title: 'Data Mutations: Insert, Delete and Edit with Page Stability',
  description: 'Inserting and deleting keeps the page while it is valid.',
  expected: 'Delete until page 3 disappears and it is clamped.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['page', '3'],
    ['clamp-policy', 'clamp-and-emit'],
  ],
  events: ['war-page-corrected'],
  setup({ element, button }) {
    button('Insert 5', () => {
      element.totalItems += 5;
    });
    button('Delete 5', () => {
      element.totalItems -= 5;
    });
    button('Delete 70', () => {
      element.totalItems = Math.max(0, element.totalItems - 70);
    });
  },
});
