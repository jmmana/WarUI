import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F15',
  title: 'Auto Page Size from Viewport Height',
  description: 'The page size is computed from the height available for rows.',
  expected: 'Change the height: the page holds as many rows as fit.',
  attributes: [
    ['total-items', '200'],
    ['show-info', true],
  ],
  events: ['war-page-size-change'],
  setup({ doc, element, button }) {
    button('Short (160px)', () => element.setPageSize(Math.floor(160 / 32)));
    button('Tall (480px)', () => element.setPageSize(Math.floor(480 / 32)));
    button('Fit this window', () =>
      element.setPageSize(
        Math.max(5, Math.floor((doc.defaultView!.innerHeight - 200) / 32)),
      ),
    );
  },
});
