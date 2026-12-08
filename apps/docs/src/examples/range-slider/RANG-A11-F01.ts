import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F01',
  'Rendering cost and frame budget',
  'diagnostics reports render time and war-budget fires when it is exceeded.',
  {
    attributes: [
      ['label', 'Budget'],
      ['value', '20,80'],
      ['render-budget', '16'],
    ],
    setup: async ({ s, log, button }) => {
      s.addEventListener('war-budget', (event) =>
        log((event as CustomEvent).detail),
      );
      button('100 updates', async () => {
        const start = performance.now();
        for (let i = 0; i < 100; i++) {
          s.value = [i % 50, 60 + (i % 40)];
          await s.updateComplete;
        }
        log(`average ${((performance.now() - start) / 100).toFixed(2)} ms`);
        log(s.diagnostics());
      });
    },
    code: "s.addEventListener('war-budget', (event) => log((event as CustomEvent).detail));\nbutton('100 updates', async () => { const start = performance.now(); for (let i = 0; i < 100; i++) { s.value = [i % 50, 60 + (i % 40)]; await s.updateComplete; } log(`average ${((performance.now() - start) / 100).toFixed(2)} ms`); log(s.diagnostics()); });",
  },
);
