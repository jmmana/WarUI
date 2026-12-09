import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F02',
  title: 'Typed pageSizeChange event',
  description: 'war-page-size-change carries the new and previous size.',
  expected: 'The selector reports source size-selector.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
  ],
  events: ['war-page-size-change'],
  setup({ element, button }) {
    button('setPageSize(50)', () => element.setPageSize(50));
  },
});
