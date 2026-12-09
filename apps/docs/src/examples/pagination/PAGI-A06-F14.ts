import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F14',
  title: 'Fetch error handling and retry',
  description: 'A failed request shows an error with a Retry button.',
  expected:
    'The first try of each page fails; Retry succeeds. error-policy can revert.',
  attributes: [['total-items', '95']],
  events: ['war-load-error', 'war-loaded'],
  setup({ element }) {
    const failed = new Set<number>();
    element.dataSource = async ({ page }: { page: number }) => {
      if (!failed.has(page)) {
        failed.add(page);
        throw new Error('server unavailable');
      }
      return { items: [], total: 95 };
    };
  },
});
