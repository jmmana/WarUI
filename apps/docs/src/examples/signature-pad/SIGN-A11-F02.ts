import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F02',
  'Large data sets',
  'A large amount of content still renders; the time is shown.',
  {
    setup: async ({ s, log, button }) => {
      button('1 000 strokes', async () => {
        const start = performance.now();
        s.setStrokes(
          Array.from({ length: 1000 }, (_, i) => ({
            color: 'currentColor',
            width: 1,
            points: [
              [(i % 50) * 12, Math.floor(i / 50) * 10, 0.5, 0],
              [(i % 50) * 12 + 8, Math.floor(i / 50) * 10 + 6, 0.5, 16],
            ],
          })),
        );
        await s.updateComplete;
        log(
          `${s.getState().strokes} strokes in ${Math.round(performance.now() - start)}ms`,
        );
      });
    },
    code: "button('1 000 strokes', async () => { const start = performance.now(); s.setStrokes(Array.from({ length: 1000 }, (_, i) => ({ color: 'currentColor', width: 1, points: [[(i % 50) * 12, Math.floor(i / 50) * 10, 0.5, 0], [(i % 50) * 12 + 8, Math.floor(i / 50) * 10 + 6, 0.5, 16]] }))); await s.updateComplete; log(`${s.getState().strokes} strokes in ${Math.round(performance.now() - start)}ms`); });",
  },
);
