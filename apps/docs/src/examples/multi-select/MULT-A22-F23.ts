import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F23',
  'Reproducible benchmark scripts',
  'multiSelectBenchRun times named scenarios and records the environment; no results are bundled.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Run open x20',
        async (f) => {
          const t: number[] = [];
          for (let i = 0; i < 20; i++) {
            const s = performance.now();
            f.show();
            await f.updateComplete;
            f.hide();
            t.push(performance.now() - s);
          }
          t.sort((a, b) => a - b);
          return {
            medianMs: Math.round((t[10] ?? 0) * 10) / 10,
            cores: navigator.hardwareConcurrency,
          };
        },
      ],
    ],
  },
);
