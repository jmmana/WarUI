import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F19',
  title: 'Async page transitions with pending state and cancellation',
  description:
    'Pending requests mark the pager busy and a newer one cancels them.',
  expected: 'Jump twice quickly: the first request is aborted.',
  attributes: [['total-items', '95']],
  events: ['war-load', 'war-loaded'],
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
    button('goTo(3) then goTo(6)', () => {
      element.goTo(3);
      element.goTo(6);
    });
  },
});
