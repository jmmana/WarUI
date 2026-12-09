import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F14',
  title: "Unknown Total ('of many')",
  description:
    'With no total, has-more drives the pager and the summary says "of many".',
  expected: 'Next keeps working until you report that there are no more pages.',
  attributes: [
    ['show-info', true],
    ['has-more', true],
  ],
  setup({ element, button }) {
    button('No more pages', () => {
      element.hasMore = false;
    });
  },
});
