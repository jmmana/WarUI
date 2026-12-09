import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F05',
  title: 'Localised range summary with parameters',
  description: 'The range message receives {range} and {total}.',
  expected: 'The overridden sentence updates with the page.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element }) {
    element.messages = {
      paginationRange: 'Showing {range} out of {total} records',
    };
  },
});
