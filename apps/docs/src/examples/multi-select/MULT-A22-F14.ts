import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F14',
  'Batch value updates with a single change event',
  'setValue and batch emit one war-change, with per-item events only when asked.',
  [['emit-per-item-events', true]],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      [
        'Select 100',
        (f) => {
          const seen: string[] = [];
          f.addEventListener('war-change', () => seen.push('change'));
          f.addEventListener('war-tag-add', () => seen.push('add'));
          f.setValue((f.options as string[]).slice(0, 100));
          return {
            changes: seen.filter((s) => s === 'change').length,
            adds: seen.filter((s) => s === 'add').length,
          };
        },
      ],
    ],
  },
);
