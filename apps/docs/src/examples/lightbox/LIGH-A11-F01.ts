import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F01',
  'Rendering cost and frame budget',
  'diagnostics reports render time; war-budget fires when exceeded.',
  {
    attributes: [
      ['mode', 'dock'],
      ['render-budget', '16'],
      ['loop', true],
    ],
    setup: async ({ s, log, button }) => {
      s.addEventListener('war-budget', (event) =>
        log((event as CustomEvent).detail),
      );
      button('30 slide changes', async () => {
        s.open(0);
        const start = performance.now();
        for (let i = 0; i < 30; i++) {
          s.next();
          await s.updateComplete;
        }
        log(`average ${((performance.now() - start) / 30).toFixed(2)} ms`);
        log(s.diagnostics());
      });
    },
    code: "s.addEventListener('war-budget', (event) => log((event as CustomEvent).detail));\nbutton('30 slide changes', async () => { s.open(0); const start = performance.now(); for (let i = 0; i < 30; i++) { s.next(); await s.updateComplete; } log(`average ${((performance.now() - start) / 30).toFixed(2)} ms`); log(s.diagnostics()); });",
  },
);
