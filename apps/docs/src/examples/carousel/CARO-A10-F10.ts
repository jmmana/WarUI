import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F10',
  'Tree-shakeable modular effect plugins (slide/fade core vs. coverflow, cube, thumbnails, zoom)',
  'The carousel registers from its own module, apart from the rest of the library. Effects are CSS inside it; there are no separate plugins and no cube.',
  {
    setup: ({ log, button }) => {
      button('Import only the carousel', async () => {
        const module =
          await import('@warlockcode/warui/components/carousel/war-carousel.js');
        log(`exports: ${Object.keys(module).join(', ')}`);
      });
    },
    code: "button('Import only the carousel', async () => { const module = await import('@warlockcode/warui/components/carousel/war-carousel.js'); log(`exports: ${Object.keys(module).join(', ')}`); });",
  },
);
