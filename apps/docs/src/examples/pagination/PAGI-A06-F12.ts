import { paginationFeature } from '../../lib/pagination-feature-example.js';

const PAGE_ITEMS = Array.from({ length: 95 }, (_, i) => `Record ${i + 1}`);

export default paginationFeature({
  id: 'PAGI-A06-F12',
  title: 'Request cancellation and stale-response protection',
  description:
    'A newer request aborts the older one and late answers are ignored.',
  expected: 'Press both buttons quickly: only page 5 is loaded.',
  attributes: [['total-items', '95']],
  events: ['war-loaded', 'war-stale-response'],
  setup({ element, log, button }) {
    element.dataSource = ({ page, pageSize, signal }) =>
      new Promise((resolve, reject) => {
        const done = setTimeout(
          () =>
            resolve({
              items: PAGE_ITEMS.slice((page - 1) * pageSize, page * pageSize),
              total: PAGE_ITEMS.length,
            }),
          600,
        );
        signal.addEventListener('abort', () => {
          clearTimeout(done);
          log(`request for page ${page} aborted`);
          reject(new Error('aborted'));
        });
      });
    button('Page 3 then 5', () => {
      element.goTo(3);
      element.goTo(5);
    });
  },
});
