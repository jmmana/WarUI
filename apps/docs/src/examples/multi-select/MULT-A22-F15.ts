import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F15',
  'Coalesced interaction events',
  'coalesce-changes merges rapid changes into one event after change-throttle-ms.',
  [
    ['coalesce-changes', true],
    ['change-throttle-ms', '100'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Five rapid changes',
        async (f) => {
          const seen: unknown[] = [];
          f.addEventListener('war-change', (e) =>
            seen.push((e as CustomEvent).detail),
          );
          for (let i = 1; i <= 5; i++)
            f.setValue((f.options as string[]).slice(0, i));
          await new Promise((r) => setTimeout(r, 150));
          return { events: seen.length };
        },
      ],
    ],
  },
);
