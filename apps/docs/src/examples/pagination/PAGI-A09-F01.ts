import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F01',
  title: 'Built-in English message catalogue',
  description: 'English messages are built in.',
  expected: 'The summary and names are in English with no setup.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-first-button', true],
    ['show-last-button', true],
  ],
  setup({ element, log, button }) {
    button('Read messages', () =>
      log(
        ['paginationLabel', 'paginationNext', 'paginationLoadMore']
          .map((key) => element.getMessage(key))
          .join(', '),
      ),
    );
  },
});
