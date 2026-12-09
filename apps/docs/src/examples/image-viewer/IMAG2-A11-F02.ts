import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A11-F02',
  'Large data sets',
  'A large amount of content still renders; the time is shown.',
  {
    setup: async ({ s, log, button }) => {
      button('5 000 images', async () => {
        const start = performance.now();
        const base = s.items[0]!;
        s.items = Array.from({ length: 5000 }, (_, i) => ({
          ...base,
          alt: `Photo ${i + 1}`,
        }));
        await s.updateComplete;
        log(
          `${s.shown.length} images in ${Math.round(performance.now() - start)}ms`,
        );
      });
    },
    code: "button('5 000 images', async () => { const start = performance.now(); const base = s.items[0]!; s.items = Array.from({ length: 5000 }, (_, i) => ({ ...base, alt: `Photo ${i + 1}` })); await s.updateComplete; log(`${s.shown.length} images in ${Math.round(performance.now() - start)}ms`); });",
  },
);
