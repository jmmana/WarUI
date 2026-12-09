import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F21',
  'Scalability Stress Playground and Benchmarks',
  'Time a stepper with thousands of steps.',
  {
    attributes: [
      ['virtualize', true],
      ['panel-mode', 'lazy'],
    ],
    setup: ({ s, log, button }) => {
      for (const n of [100, 1000, 5000])
        button(`${n} steps`, async () => {
          const start = performance.now();
          s.steps = Array.from({ length: n }, (_, i) => ({
            id: `s${i}`,
            label: `Step ${i + 1}`,
          }));
          await s.updateComplete;
          log(`${n}: ${Math.round(performance.now() - start)}ms`);
        });
    },
    code: 'for (const n of [100, 1000, 5000]) button(`${n} steps`, async () => { const start = performance.now(); s.steps = Array.from({ length: n }, (_, i) => ({ id: `s${i}`, label: `Step ${i + 1}` })); await s.updateComplete; log(`${n}: ${Math.round(performance.now() - start)}ms`); });',
  },
);
