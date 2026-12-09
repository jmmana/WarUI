import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F07',
  title: 'Cancellable beforeChange hook',
  description: 'war-before-change can cancel or redirect a change.',
  expected: 'Page 3 is refused and page 4 is redirected to 5.',
  attributes: [['total-items', '95']],
  events: ['war-page-change', 'war-change-cancelled'],
  setup({ element }) {
    element.addEventListener('war-before-change', (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail.page === 3) event.preventDefault();
      if (detail.page === 4) detail.redirect(5);
    });
  },
});
