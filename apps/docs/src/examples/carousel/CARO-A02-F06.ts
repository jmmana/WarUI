import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F06',
  'Parallax layered slide depth (data-war-parallax)',
  'Elements marked data-war-parallax move at their own speed while the track scrolls.',
  {
    attributes: [['parallax', true]],
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...Array.from({ length: 4 }, (_, i) => {
          const slide = el('div', '', {
            style:
              'border:1px solid;border-radius:.5rem;min-block-size:9rem;overflow:hidden;text-align:center;padding-block:1rem',
          });
          slide.append(
            el('h3', `Layer ${i + 1}`, { 'data-war-parallax': '2' }),
            el('p', 'slower text', { 'data-war-parallax': '0.5' }),
          );
          return slide;
        }),
      );
      s.parallax = true;
      button('Next', async () => {
        s.next();
        await new Promise((done) => setTimeout(done, 120));
        const h = s.slides[s.activeIndex]!.querySelector('h3')!;
        log(
          `mid-move translate of the heading: ${getComputedStyle(h).translate}`,
        );
      });
      button('Previous', () => {
        s.prev();
        log(`slide ${s.activeIndex + 1}`);
      });
    },
    code: "s.replaceChildren(...Array.from({ length: 4 }, (_, i) => {\n  const slide = el('div', '', { style: 'border:1px solid;border-radius:.5rem;min-block-size:9rem;overflow:hidden;text-align:center;padding-block:1rem' });\n  slide.append(el('h3', `Layer ${i + 1}`, { 'data-war-parallax': '2' }), el('p', 'slower text', { 'data-war-parallax': '0.5' }));\n  return slide;\n}));\ns.parallax = true;\nbutton('Next', async () => { s.next(); await new Promise((done) => setTimeout(done, 120)); const h = s.slides[s.activeIndex]!.querySelector('h3')!; log(`mid-move translate of the heading: ${getComputedStyle(h).translate}`); });\nbutton('Previous', () => { s.prev(); log(`slide ${s.activeIndex + 1}`); });",
  },
);
