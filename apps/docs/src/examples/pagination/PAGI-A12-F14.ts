import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F14',
  title: 'Pending state with optimistic navigation and rollback',
  description: 'The page moves at once and rolls back if the load fails.',
  expected: 'Pages above 3 fail and return to the previous page.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['error-policy', 'revert'],
  ],
  events: ['war-load-error'],
  setup({ element }) {
    element.dataSource = async ({ page }: { page: number }) => {
      await new Promise((done) => setTimeout(done, 600));
      if (page > 3) throw new Error('not available');
      return { items: [], total: 95 };
    };
  },
});
