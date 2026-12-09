import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F02',
  title: 'Show / Hide Range Info',
  description: 'The summary is shown only when show-info is set.',
  expected: 'The button adds and removes the summary.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    button('Toggle range info', () => {
      element.showInfo = !element.showInfo;
    });
  },
});
