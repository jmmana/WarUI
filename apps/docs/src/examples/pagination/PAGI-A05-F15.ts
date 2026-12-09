import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F15',
  title: 'Loading State of the Summary',
  description: 'While loading, the summary says so.',
  expected: 'The button shows the loading text for one second.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element, button }) {
    button('Load for 1s', () => {
      element.loading = true;
      setTimeout(() => (element.loading = false), 1000);
    });
  },
});
