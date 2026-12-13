import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { identifiers } from '../../lib/combo-data.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A11-F10',
  'Web Worker Filtering for Huge Datasets',
  'Indexing and filtering run in a self-hosted worker. Stale answers are dropped by request id, and a failing worker falls back to the main thread.',
  [
    ['virtual-scroll', true],
    ['filter-worker', true],
    ['filter-mode', 'fuzzy'],
  ],
  {
    options: identifiers(500_000),
    controls: [check('worker', 'Filter in a worker', true)],
    setup: (box, values) => {
      box.filterWorker = values.worker !== false;
      box.workerFactory = () =>
        new Worker(
          new URL(
            '../../../../../packages/components/src/components/combo-box/combo-filter-worker.ts',
            import.meta.url,
          ),
          { type: 'module' },
        );
    },
    actions: [['Simulate worker failure', (box) => box.failWorker()]],
    panel: (doc, box) =>
      livePanel(
        doc,
        box,
        ['war-filter-change', 'war-worker-error'],
        (b) => b.filterStats,
      ),
  },
);
