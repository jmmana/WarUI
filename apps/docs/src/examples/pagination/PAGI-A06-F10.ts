import { paginationFeature } from '../../lib/pagination-feature-example.js';

const PAGE_ITEMS = Array.from({ length: 95 }, (_, i) => `Record ${i + 1}`);

export default paginationFeature({
  id: 'PAGI-A06-F10',
  title: 'Server-side paging contract',
  description:
    'A data source receives page and size and returns items and total.',
  expected: 'The total arrives with the first response.',
  attributes: [['show-info', true]],
  events: ['war-load', 'war-loaded'],
  setup({ element, log }) {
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
  },
});
