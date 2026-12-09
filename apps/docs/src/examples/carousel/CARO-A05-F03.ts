import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A05-F03',
  'Auto-scroll slide into view on keyboard focus (focusin synchronization)',
  'Focusing something inside a slide brings that slide into view.',
  {
    attributes: [['hide-offscreen-slides', 'false']],
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...[1, 2, 3, 4].map((i) => {
          const slide = el('div', '', {
            style: 'padding:2rem;border:1px solid',
          });
          slide.append(el('button', `Action ${i}`, { type: 'button' }));
          return slide;
        }),
      );
      s.hideOffscreenSlides = false;
      button('Focus action 3', () => {
        s.slides[2]!.querySelector('button')!.focus();
        log(`active slide ${s.activeIndex + 1}`);
      });
    },
    code: "s.replaceChildren(...[1, 2, 3, 4].map((i) => { const slide = el('div', '', { style: 'padding:2rem;border:1px solid' }); slide.append(el('button', `Action ${i}`, { type: 'button' })); return slide; }));\ns.hideOffscreenSlides = false;\nbutton('Focus action 3', () => { s.slides[2]!.querySelector('button')!.focus(); log(`active slide ${s.activeIndex + 1}`); });",
  },
);
