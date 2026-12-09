import { paginationFeature } from '../../lib/pagination-feature-example.js';

const PAGE_ITEMS = Array.from({ length: 95 }, (_, i) => `Record ${i + 1}`);

export default paginationFeature({
  id: 'PAGI-A06-F20',
  title: 'Adjacent-page prefetch and page cache',
  description: 'Loaded pages are cached and the next one is fetched ahead.',
  expected: 'Going to the next page is a cache hit.',
  attributes: [
    ['total-items', '95'],
    ['cache', true],
    ['prefetch', '1'],
  ],
  events: ['war-prefetch', 'war-cache-hit', 'war-loaded'],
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
