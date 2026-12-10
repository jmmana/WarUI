import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F21',
  title: 'State serialization and URL synchronization',
  description: 'Page and size are written to and read from the query string.',
  expected:
    'Navigating updates the address bar; reload restores the page; invalid values are clamped.',
  attributes: [
    ['total-items', '95'],
    ['url-sync', true],
    ['url-history', 'replace'],
    ['page-param', 'page'],
    ['page-size-param', 'size'],
    ['show-page-size-selector', true],
  ],
  events: ['war-change'],
  setup({ doc, log, button }) {
    button('Show URL', () =>
      log(doc.defaultView?.location.search || '(empty)'),
    );
  },
});
