import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F11',
  'Performance with long strokes',
  'Thousands of points still draw; the render time is shown.',
  {
    setup: async ({ s, log, button }) => {
      button('20 000 points', async () => {
        const start = performance.now();
        s.addStroke(
          Array.from({ length: 20000 }, (_, i) => [
            (i / 20000) * 600,
            100 + Math.sin(i / 50) * 70,
          ]),
        );
        await s.updateComplete;
        log(`drawn in ${Math.round(performance.now() - start)}ms`);
      });
    },
    code: "button('20 000 points', async () => { const start = performance.now(); s.addStroke(Array.from({ length: 20000 }, (_, i) => [(i / 20000) * 600, 100 + Math.sin(i / 50) * 70])); await s.updateComplete; log(`drawn in ${Math.round(performance.now() - start)}ms`); });",
  },
);
