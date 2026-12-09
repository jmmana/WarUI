import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F07',
  'Multiple divisions',
  'Further images take their own share of the width.',
  {
    attributes: [['start', '35']],
    setup: ({ s }) => {
      s.dividers = [
        { src: s.afterSrc.replace('Harbour', 'Dusk'), at: 75, label: 'Dusk' },
      ];
    },
    code: "s.dividers = [{ src: s.afterSrc.replace('Harbour', 'Dusk'), at: 75, label: 'Dusk' }];",
  },
);
