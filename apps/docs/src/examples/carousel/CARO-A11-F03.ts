import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F03',
  'Intelligent lazy image loading & adjacent-slide preloading (lazyLoadImages, preloadAdjacent)',
  'preloadAdjacent sets how far ahead pictures are requested.',
  {
    setup: async ({ s, log, button }) => {
      s.replaceChildren();
      const { picture } = await import('../../lib/lightbox-example.js');
      s.lazyLoadImages = true;
      s.items = Array.from({ length: 20 }, (_, i) => ({
        id: String(i),
        src: picture(`Photo ${i + 1}`, i * 30, 480),
        alt: `Photo ${i + 1}`,
      }));
      const loaded = () => s.shadowRoot!.querySelectorAll('img[src]').length;
      button('How many loaded?', () =>
        log(`${loaded()} of ${s.slideTotal} pictures requested`),
      );
      button('Preload 3 each side', () => {
        s.preloadAdjacent = 3;
        log('preloadAdjacent 3');
      });
      button('Next', async () => {
        s.next();
        await new Promise((done) => setTimeout(done, 700));
        log(`${loaded()} requested`);
      });
    },
    code: "s.replaceChildren();\nconst { picture } = await import('../../lib/lightbox-example.js');\ns.lazyLoadImages = true;\ns.items = Array.from({ length: 20 }, (_, i) => ({ id: String(i), src: picture(`Photo ${i + 1}`, i * 30, 480), alt: `Photo ${i + 1}` }));\nconst loaded = () => s.shadowRoot!.querySelectorAll('img[src]').length;\nbutton('How many loaded?', () => log(`${loaded()} of ${s.slideTotal} pictures requested`));\nbutton('Preload 3 each side', () => { s.preloadAdjacent = 3; log('preloadAdjacent 3'); });\nbutton('Next', async () => { s.next(); await new Promise((done) => setTimeout(done, 700)); log(`${loaded()} requested`); });",
  },
);
