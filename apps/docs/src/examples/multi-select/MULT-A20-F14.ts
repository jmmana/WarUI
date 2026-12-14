import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F14',
  'Change source metadata and silent mutations',
  'Events carry a reason and setValue can skip the event.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
    },
    actions: [
      [
        'Silent',
        (f) => {
          const seen: string[] = [];
          f.addEventListener('war-change', (ev) =>
            seen.push((ev as CustomEvent<{ reason: string }>).detail.reason),
          );
          f.setValue(['Fruit 1'], { silent: true });
          f.setValue(['Fruit 2']);
          return { reasons: seen };
        },
      ],
    ],
  },
);
