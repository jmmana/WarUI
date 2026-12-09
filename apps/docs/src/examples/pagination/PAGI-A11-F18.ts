import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F18',
  title: 'Unknown total and cursor-based mode',
  description: 'Cursor paging with no total.',
  expected: 'Each next page is requested with the previous cursor.',
  attributes: [
    ['has-more', true],
    ['show-info', true],
  ],
  events: ['war-load'],
  setup({ element, log }) {
    element.dataSource = async ({
      page,
      cursor,
    }: {
      page: number;
      cursor?: string;
    }) => {
      log(`cursor ${cursor ?? '(start)'}`);
      return { items: [], hasMore: page < 5, nextCursor: `c${page}` };
    };
  },
});
