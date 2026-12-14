import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F15',
  title: 'Unknown total with hasMore paging',
  description:
    'Without a total, Next stays enabled while the backend reports more results.',
  expected: 'Next works until the simulated backend reports no more results.',
  attributes: [
    ['has-more', true],
    ['show-info', true],
  ],
  events: ['war-page-change'],
  setup({ element, log, button }) {
    const LAST = 6;
    element.addEventListener('war-page-change', (event: Event) => {
      const { page } = (event as CustomEvent).detail;
      element.hasMore = page < LAST;
      if (!element.hasMore)
        log(`backend reports no more results at page ${page}`);
    });
    button('Toggle has-more', () => {
      element.hasMore = !element.hasMore;
      log(`hasMore=${element.hasMore}`);
    });
  },
});
