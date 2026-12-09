import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F12',
  'Mixed-direction slide slidesPerView & fractional peek alignment in RTL',
  'Fractional slidesPerView peeks the next slide on the left in right-to-left.',
  {
    setup: ({ s, log, button }) => {
      s.dir = 'rtl';
      s.slidesPerView = 2.25;
      button('Measure', async () => {
        await s.updateComplete;
        const view = s
          .shadowRoot!.querySelector('.viewport')!
          .getBoundingClientRect();
        log(
          s.slides
            .slice(0, 3)
            .map((slide, i) => {
              const r = slide.getBoundingClientRect();
              return `slide ${i + 1}: ${Math.round(view.right - r.right)}px from the right`;
            })
            .join('; '),
        );
      });
    },
    code: "s.dir = 'rtl';\ns.slidesPerView = 2.25;\nbutton('Measure', async () => { await s.updateComplete; const view = s.shadowRoot!.querySelector('.viewport')!.getBoundingClientRect(); log(s.slides.slice(0, 3).map((slide, i) => { const r = slide.getBoundingClientRect(); return `slide ${i + 1}: ${Math.round(view.right - r.right)}px from the right`; }).join('; ')); });",
  },
);
