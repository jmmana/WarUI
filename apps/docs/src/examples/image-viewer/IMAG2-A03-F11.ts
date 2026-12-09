import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F11',
  'Virtualised large sets',
  'Thumbnails load only when scrolled into view, even for thousands.',
  {
    setup: async ({ s, log, button }) => {
      button('2 000 images', async () => {
        const base = s.items;
        s.items = Array.from({ length: 2000 }, (_, i) => ({
          ...base[i % 3]!,
          src: `${base[i % 3]!.src}#${i}`,
          alt: `Photo ${i + 1}`,
        }));
        s.thumbnails = true;
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelectorAll('.thumbs img[loading=lazy]').length} lazy thumbnails`,
        );
      });
    },
    code: "button('2 000 images', async () => { const base = s.items; s.items = Array.from({ length: 2000 }, (_, i) => ({ ...base[i % 3]!, src: `${base[i % 3]!.src}#${i}`, alt: `Photo ${i + 1}` })); s.thumbnails = true; await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('.thumbs img[loading=lazy]').length} lazy thumbnails`); });",
  },
);
