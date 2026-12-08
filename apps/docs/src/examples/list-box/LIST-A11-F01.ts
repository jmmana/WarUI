import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F01',
  'Rendering cost and frame budget',
  'diagnostics reports render time; war-budget fires when it is exceeded.',
  {
    attributes: [
      ['label', 'Budget'],
      ['render-budget', '16'],
      ['multiple', true],
    ],
    setup: async ({ s, log, button }) => {
      s.addEventListener('war-budget', (event) =>
        log((event as CustomEvent).detail),
      );
      button('50 updates', async () => {
        const start = performance.now();
        for (let i = 0; i < 50; i++) {
          s.value = i % 2 ? ['apple'] : ['pear'];
          await s.updateComplete;
        }
        log(`average ${((performance.now() - start) / 50).toFixed(2)} ms`);
        log(s.diagnostics());
      });
    },
    code: "s.addEventListener('war-budget', (event) => log((event as CustomEvent).detail));\nbutton('50 updates', async () => { const start = performance.now(); for (let i = 0; i < 50; i++) { s.value = i % 2 ? ['apple'] : ['pear']; await s.updateComplete; } log(`average ${((performance.now() - start) / 50).toFixed(2)} ms`); log(s.diagnostics()); });",
  },
);
