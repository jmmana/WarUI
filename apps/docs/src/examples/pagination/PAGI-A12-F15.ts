import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F15',
  title: 'Retry with backoff after load failure',
  description: 'Failed loads retry with doubling delays.',
  expected: 'Each page fails twice, then loads.',
  attributes: [
    ['total-items', '95'],
    ['retries', '3'],
    ['retry-delay', '300'],
  ],
  events: ['war-retry', 'war-loaded', 'war-load-error'],
  setup({ element }) {
    const tries = new Map<number, number>();
    element.dataSource = async ({ page }: { page: number }) => {
      const count = (tries.get(page) ?? 0) + 1;
      tries.set(page, count);
      if (count < 3) throw new Error('flaky');
      return { items: [], total: 95 };
    };
  },
});
