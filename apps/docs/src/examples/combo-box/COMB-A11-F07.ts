import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { cities } from '../../lib/combo-data.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A11-F07',
  'Memoized Filtering with Incremental Narrowing',
  'Extending the query only searches the previous result, and a repeated query comes straight from the cache. The panel shows the last filter.',
  [
    ['virtual-scroll', true],
    ['filter-mode', 'contains'],
    ['ignore-diacritics', true],
  ],
  {
    options: cities(300_000),
    controls: [check('memoize', 'Memoize filter', true)],
    setup: (box, values) => {
      box.memoizeFilter = values.memoize !== false;
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-filter-change'], (b) => ({
        ...b.lastFilter,
        stats: b.filterStats,
      })),
  },
);
