import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A08-F12',
  'Token export and strict style policies',
  'Tokens export as CSS text; styles use constructable sheets, not inline styles.',
  {
    attributes: [['label', 'Search']],
    actions: [
      [
        'exportTokens()',
        (box) => {
          box.dataset.tokens = box.exportTokens();
        },
      ],
    ],
    readout: (box) => box.dataset.tokens ?? 'Press the button.',
  },
);
