import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F16',
  title: 'Cursor-based and unknown-total paging',
  description:
    'The data source returns a cursor that is handed back for the next page.',
  expected: 'Next passes the previous cursor; the end is detected by hasMore.',
  attributes: [['show-info', true]],
  events: ['war-load', 'war-loaded'],
  setup({ element, log }) {
    element.dataSource = async ({
      page,
      cursor,
    }: {
      page: number;
      cursor?: string;
    }) => {
      log(`request page ${page} with cursor ${cursor ?? '(none)'}`);
      return {
        items: [],
        hasMore: page < 4,
        nextCursor: `after-${page * 10}`,
      };
    };
  },
});
