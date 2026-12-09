import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F19',
  title: 'Pending state and race-safe async page changes',
  description:
    'Responses arrive out of order; outdated ones are ignored and reported.',
  expected:
    'Click quickly through pages: war-stale-response lists the ignored answers.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  events: ['war-load', 'war-loaded', 'war-stale-response', 'war-load-error'],
  setup({ element, log, button }) {
    let fail = false;
    element.dataSource = ({ page }: { page: number }) =>
      new Promise((resolve, reject) =>
        setTimeout(
          () => {
            if (fail) {
              fail = false;
              reject(new Error('simulated failure'));
            } else resolve({ items: [], total: 95 });
          },
          200 + Math.random() * 1300,
        ),
      );
    button('Fail next request', () => log(`fail next=${(fail = true)}`));
  },
});
