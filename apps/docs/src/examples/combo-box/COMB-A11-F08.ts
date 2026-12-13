import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { cities } from '../../lib/combo-data.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A11-F08',
  'Minimal Re-renders on Keystrokes',
  'The input updates at once and the filter runs after a debounce or an idle moment. Rows that did not change keep their render count.',
  [
    ['virtual-scroll', true],
    ['render-counter', true],
    ['filter-debounce-ms', '120'],
    ['filter-scheduling', 'transition'],
  ],
  {
    options: cities(100_000),
    controls: [check('badges', 'Render badges', true)],
    setup: (box, values) => {
      box.renderCounter = values.badges !== false;
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-render-commit'], (b) => ({
        rowsEverRendered: b.rowRenderCounts.size,
        totalRenders: [...b.rowRenderCounts.values()].reduce(
          (a, n) => a + n,
          0,
        ),
      })),
  },
);
