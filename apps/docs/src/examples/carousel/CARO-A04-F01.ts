import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F01',
  'Progressive lazy image loading with adjacent-slide preloading (lazyLoadImages)',
  'Only the visible picture and its neighbours get a src.',
  {
    attributes: [['lazy-load-images', true]],
    setup: async ({ s, log, button, el }) => {
      const { picture } = await import('../../lib/lightbox-example.js');
      s.replaceChildren(
        ...Array.from({ length: 8 }, (_, i) => {
          const slide = el('figure');
          slide.append(
            el('img', '', {
              'data-src': picture(`Photo ${i + 1}`, i * 40, 640),
              alt: `Photo ${i + 1}`,
              width: '640',
              height: '400',
            }),
          );
          return slide;
        }),
      );
      s.lazyLoadImages = true;
      const loaded = () =>
        s.slides.flatMap((slide, i) =>
          slide.querySelector('img')!.hasAttribute('src') ? [i + 1] : [],
        );
      button('Which are loaded?', () => log(`loaded: ${loaded().join(', ')}`));
      button('Go to 6', async () => {
        s.goTo(5);
        await new Promise((done) => setTimeout(done, 700));
        log(`loaded: ${loaded().join(', ')}`);
      });
    },
    code: "const { picture } = await import('../../lib/lightbox-example.js');\ns.replaceChildren(...Array.from({ length: 8 }, (_, i) => {\n  const slide = el('figure');\n  slide.append(el('img', '', { 'data-src': picture(`Photo ${i + 1}`, i * 40, 640), alt: `Photo ${i + 1}`, width: '640', height: '400' }));\n  return slide;\n}));\ns.lazyLoadImages = true;\nconst loaded = () => s.slides.flatMap((slide, i) => (slide.querySelector('img')!.hasAttribute('src') ? [i + 1] : []));\nbutton('Which are loaded?', () => log(`loaded: ${loaded().join(', ')}`));\nbutton('Go to 6', async () => { s.goTo(5); await new Promise((done) => setTimeout(done, 700)); log(`loaded: ${loaded().join(', ')}`); });",
  },
);
