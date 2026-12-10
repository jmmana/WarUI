import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F17',
  title: 'Cursor/token-based paging',
  description:
    'The data source returns nextCursor; the next request carries it back.',
  expected: 'The log shows each requested page with the cursor it received.',
  attributes: [
    ['variant', 'simple'],
    ['has-more', true],
  ],
  events: ['war-load', 'war-loaded'],
  setup({ element, log }) {
    element.dataSource = async ({
      page,
      cursor,
    }: {
      page: number;
      cursor?: string;
    }) => {
      log(`request page ${page} cursor=${cursor ?? 'none'}`);
      return {
        items: [],
        hasMore: page < 5,
        nextCursor: `tkn_${page + 1}`,
      };
    };
  },
});
