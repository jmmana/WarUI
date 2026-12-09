import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F13',
  title: 'Latest-wins async loading with abort',
  description: 'Only the latest request wins; older ones are aborted.',
  expected: 'The log shows the aborted pages.',
  attributes: [['total-items', '95']],
  events: ['war-loaded'],
  setup({ element, log, button }) {
    element.dataSource = ({
      page,
      signal,
    }: {
      page: number;
      signal: AbortSignal;
    }) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => resolve({ items: [], total: 95 }), 700);
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          log(`page ${page} aborted`);
          reject(new Error('aborted'));
        });
      });
    button('Request 2, 3, 4', () => {
      for (const page of [2, 3, 4]) element.goTo(page);
    });
  },
});
