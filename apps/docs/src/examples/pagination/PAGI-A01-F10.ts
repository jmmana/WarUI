import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F10',
  title: 'Derived range and offset state',
  description: 'getRangeInfo() exposes the derived start, end and page count.',
  expected: 'On page 10 of 95 items the range is 91 to 95.',
  attributes: [
    ['total-items', '95'],
    ['page', '3'],
  ],
  events: ['war-range-change'],
  setup({ element, log, button }) {
    button('Read state', () => {
      const info = element.getRangeInfo();
      log(
        `${JSON.stringify(info)} offset=${(info.page - 1) * info.pageSize} first=${info.page === 1} last=${info.page === info.pageCount}`,
      );
    });
    button('Go to last', () => element.last());
  },
});
