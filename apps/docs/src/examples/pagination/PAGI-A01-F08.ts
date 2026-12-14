import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F08',
  title: 'Recalculation when total items changes',
  description:
    'A shrinking total moves the page back and reports the correction.',
  expected:
    'Deleting from 41 to 40 items moves page 5 to 4 with one war-page-corrected; adding keeps the page.',
  attributes: [
    ['total-items', '41'],
    ['page', '5'],
    ['clamp-policy', 'clamp-and-emit'],
    ['show-info', true],
  ],
  events: ['war-page-corrected', 'war-change'],
  setup({ element, log, button }) {
    button('Delete item', () => {
      element.totalItems = Math.max(0, element.totalItems - 1);
      log(`total=${element.totalItems}`);
    });
    button('Add 10 items', () => {
      element.totalItems += 10;
      log(`total=${element.totalItems}`);
    });
  },
});
