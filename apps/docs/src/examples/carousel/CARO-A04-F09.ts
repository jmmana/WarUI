import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F09',
  'Slide image BlurHash / LQIP low-res placeholder crossfade',
  'data-placeholder paints a tiny preview behind a picture until it loads, then the picture fades in. BlurHash strings are not decoded.',
  {
    attributes: [['aspect-ratio', '16 / 10']],
    setup: async ({ s, log, button, el }) => {
      const { picture } = await import('../../lib/lightbox-example.js');
      const low = picture('', 200, 16);
      const load = () => {
        const img = s.querySelector('img')!;
        img.src = picture('Loaded', 200, 640);
        log('picture requested');
      };
      s.replaceChildren(
        ...[1, 2].map((i) => {
          const slide = el('figure');
          slide.append(
            el('img', '', {
              'data-placeholder': low,
              alt: `Photo ${i}`,
              width: '640',
              height: '400',
            }),
          );
          return slide;
        }),
      );
      button('Load the picture', load);
      button('Check state', () =>
        log(
          `placeholder ${s.slides[0]!.hasAttribute('data-war-lqip')}, loaded ${s.querySelector('img')!.hasAttribute('data-war-loaded')}`,
        ),
      );
    },
    code: "const { picture } = await import('../../lib/lightbox-example.js');\nconst low = picture('', 200, 16);\nconst load = () => { const img = s.querySelector('img')!; img.src = picture('Loaded', 200, 640); log('picture requested'); };\ns.replaceChildren(...[1, 2].map((i) => {\n  const slide = el('figure');\n  slide.append(el('img', '', { 'data-placeholder': low, alt: `Photo ${i}`, width: '640', height: '400' }));\n  return slide;\n}));\nbutton('Load the picture', load);\nbutton('Check state', () => log(`placeholder ${s.slides[0]!.hasAttribute('data-war-lqip')}, loaded ${s.querySelector('img')!.hasAttribute('data-war-loaded')}`));",
  },
);
