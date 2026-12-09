import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F02',
  'Variable-width auto-sized slides (slidesPerView="auto")',
  'With slidesPerView auto every slide keeps its own width.',
  {
    attributes: [['slides-per-view', 'auto']],
    setup: ({ s, log, button, el }) => {
      const widths = [220, 120, 300, 160, 240, 140];
      s.replaceChildren(
        ...widths.map((w, i) => {
          const card = el('div', `Slide ${i + 1}`);
          card.style.cssText = `inline-size:${w}px;min-block-size:6rem;display:grid;place-items:center;border:1px solid;border-radius:.5rem`;
          return card;
        }),
      );
      s.slidesPerView = 'auto';
      s.gap = 8;
      button('Read widths', () =>
        log(
          s.slides
            .map((slide) => Math.round(slide.getBoundingClientRect().width))
            .join(', '),
        ),
      );
    },
    code: "const widths = [220, 120, 300, 160, 240, 140];\ns.replaceChildren(...widths.map((w, i) => {\n  const card = el('div', `Slide ${i + 1}`);\n  card.style.cssText = `inline-size:${w}px;min-block-size:6rem;display:grid;place-items:center;border:1px solid;border-radius:.5rem`;\n  return card;\n}));\ns.slidesPerView = 'auto';\ns.gap = 8;\nbutton('Read widths', () => log(s.slides.map((slide) => Math.round(slide.getBoundingClientRect().width)).join(', ')));",
  },
);
