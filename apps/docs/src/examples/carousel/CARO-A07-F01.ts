import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F01',
  'WAI-ARIA Carousel landmark (role="region", aria-roledescription="carousel")',
  'The carousel is a named region landmark.',
  {
    setup: ({ s, log, button }) => {
      button('Read roles', () => {
        const region = s.shadowRoot!.querySelector('section')!;
        log(
          `${region.getAttribute('role')} / ${region.getAttribute('aria-roledescription')} / ${region.getAttribute('aria-label')}`,
        );
        log(
          `${s.slides[1]!.getAttribute('role')} / ${s.slides[1]!.getAttribute('aria-roledescription')} / ${s.slides[1]!.getAttribute('aria-label')}`,
        );
      });
      button('Rename', async () => {
        s.label = 'Offers';
        await s.updateComplete;
        log(s.shadowRoot!.querySelector('section')!.getAttribute('aria-label'));
      });
    },
    code: "button('Read roles', () => { const region = s.shadowRoot!.querySelector('section')!; log(`${region.getAttribute('role')} / ${region.getAttribute('aria-roledescription')} / ${region.getAttribute('aria-label')}`); log(`${s.slides[1]!.getAttribute('role')} / ${s.slides[1]!.getAttribute('aria-roledescription')} / ${s.slides[1]!.getAttribute('aria-label')}`); });\nbutton('Rename', async () => { s.label = 'Offers'; await s.updateComplete; log(s.shadowRoot!.querySelector('section')!.getAttribute('aria-label')); });",
  },
);
