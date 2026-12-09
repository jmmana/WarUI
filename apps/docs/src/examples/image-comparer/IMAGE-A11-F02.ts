import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A11-F02',
  'Large data sets',
  'A large amount of content still renders; the time is shown.',
  {
    setup: async ({ log, button }) => {
      button('Compare 1 million pixels', async () => {
        const { diffPixels } = await import('@warlockcode/warui');
        const a = new Uint8ClampedArray(4_000_000);
        const b = a.slice();
        b.fill(200, 0, 40_000);
        const start = performance.now();
        const r = diffPixels(a, b, 1000, 1000);
        log(
          `${r.changed} changed in ${Math.round(performance.now() - start)}ms`,
        );
      });
    },
    code: "button('Compare 1 million pixels', async () => { const { diffPixels } = await import('@warlockcode/warui'); const a = new Uint8ClampedArray(4_000_000); const b = a.slice(); b.fill(200, 0, 40_000); const start = performance.now(); const r = diffPixels(a, b, 1000, 1000); log(`${r.changed} changed in ${Math.round(performance.now() - start)}ms`); });",
  },
);
