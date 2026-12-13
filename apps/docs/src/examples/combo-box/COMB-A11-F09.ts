import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { cities } from '../../lib/combo-data.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A11-F09',
  'Incremental (Time-Sliced) Rendering and Indexing',
  'The search index is built in slices that fit a frame, so the popup opens at once and filtering covers more options as the index grows.',
  [
    ['virtual-scroll', true],
    ['incremental-rendering', true],
    ['frame-budget-ms', '8'],
    ['chunk-size', '5000'],
  ],
  {
    options: cities(200_000),
    controls: [check('incremental', 'Incremental rendering', true)],
    setup: (box, values) => {
      box.incrementalRendering = values.incremental !== false;
    },
    actions: [
      [
        'Load 1M options',
        (box) => {
          box.options = cities(1_000_000);
        },
      ],
    ],
    panel: (doc, box) =>
      livePanel(doc, box, ['war-index-progress', 'war-index-ready'], (b) => ({
        progress: Math.round(b.indexProgress * 100),
        longestSliceMs: Math.round(b.filterStats.longestSliceMs),
        slices: b.filterStats.slices,
      })),
  },
);
