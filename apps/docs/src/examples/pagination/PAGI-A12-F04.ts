import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F04',
  title: 'Safe arithmetic up to Number.MAX_SAFE_INTEGER',
  description: 'Totals up to Number.MAX_SAFE_INTEGER keep exact page numbers.',
  expected: 'The last page is 900719925474100.',
  attributes: [
    ['total-items', '9007199254740991'],
    ['show-info', true],
    ['page', '900719925474099'],
    ['show-last-button', true],
  ],
  setup({ element, log, button }) {
    button('Report', () =>
      log(
        `pageCount=${element.pageCount}, safe=${Number.isSafeInteger(element.pageCount)}`,
      ),
    );
  },
});
