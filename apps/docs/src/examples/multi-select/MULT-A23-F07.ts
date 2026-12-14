import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F07',
  'Bottom sheet with drag handle and snap points',
  'snapSheet moves between the snap points and emits war-sheet-snap-change.',
  [['sheet-initial-snap', '0']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      ['Snap 1', (f) => ({ ok: f.snapSheet(1), points: f.sheetSnapPoints })],
      ['Snap 0', (f) => ({ ok: f.snapSheet(0) })],
    ],
  },
);
