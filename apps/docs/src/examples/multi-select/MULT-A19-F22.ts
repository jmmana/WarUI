import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F22',
  'Batched changes (transaction)',
  'batch groups several edits into one war-change with batched and operations.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [
      [
        'Apply preset',
        (f) => {
          const seen: unknown[] = [];
          f.addEventListener('war-change', (e) =>
            seen.push((e as CustomEvent).detail),
          );
          f.batch(() => {
            f.selectRange(0, 2);
          });
          return { events: seen.length, detail: seen[0] };
        },
      ],
    ],
  },
);
