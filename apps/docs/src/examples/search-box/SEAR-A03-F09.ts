import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A03-F09',
  'Query builder panel',
  'Conditions built in the panel stay in sync with the query text.',
  {
    attributes: [
      ['label', 'Search'],
      ['builder', 'author, title, tag'],
    ],
    readout: (box) => JSON.stringify(box.conditions),
  },
);
