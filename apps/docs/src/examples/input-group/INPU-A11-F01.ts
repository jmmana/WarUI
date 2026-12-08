import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F01',
  'Rendering cost and frame budget',
  'The panel reports the time of the last render against a 16 ms budget.',
  {
    attributes: [
      ['label', 'Frame budget'],
      ['prefix', '$'],
      ['clearable', true],
    ],
    setup: async ({ g, log, button }) => {
      button('Update 100 times', async () => {
        let worst = 0;
        for (let i = 0; i < 100; i++) {
          g.value = String(i);
          await g.updateComplete;
          worst = Math.max(worst, g.diagnostics().lastRenderMs);
        }
        log(`worst render ${worst.toFixed(2)} ms of 16 ms`);
      });
    },
    code: "button('Update 100 times', async () => { let worst = 0; for (let i = 0; i < 100; i++) { g.value = String(i); await g.updateComplete; worst = Math.max(worst, g.diagnostics().lastRenderMs); } log(`worst render ${worst.toFixed(2)} ms of 16 ms`); });",
  },
);
