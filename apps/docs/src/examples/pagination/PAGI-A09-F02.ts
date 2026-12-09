import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F02',
  title: 'Per-instance string overrides',
  description: 'The messages property overrides text for one instance.',
  expected: 'The selector reads "Results per page".',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
  ],
  setup({ element }) {
    element.messages = {
      paginationPageSize: 'Results per page',
      paginationRange: '{range} of {total} results',
    };
  },
});
