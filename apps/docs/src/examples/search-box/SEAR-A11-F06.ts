import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A11-F06',
  'Lazy loading of features',
  'The query builder code loads the first time it opens.',
  {
    attributes: [
      ['label', 'Open the builder'],
      ['builder', 'author'],
    ],
    readout: (box) =>
      box.shadowRoot?.querySelector('[part=builder]')
        ? 'builder module loaded'
        : 'builder not loaded yet',
  },
);
