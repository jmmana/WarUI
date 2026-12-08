import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A03-F06',
  'Pagination and infinite results',
  'A new search starts at page one and the address keeps query and page.',
  {
    attributes: [
      ['label', 'Search'],
      ['page', '1'],
      ['sync-url', 'demo-q'],
    ],
    readout: (box) =>
      `page ${box.page} · ${box.ownerDocument.location.search || '(no query string)'}`,
  },
);
