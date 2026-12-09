import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A05-F01',
  'WAI-ARIA carousel and slide semantics (aria-roledescription)',
  'The region is described as a carousel and each child as a slide with its position.',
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
    },
    code: "button('Read roles', () => { const region = s.shadowRoot!.querySelector('section')!; log(`${region.getAttribute('role')} / ${region.getAttribute('aria-roledescription')} / ${region.getAttribute('aria-label')}`); log(`${s.slides[1]!.getAttribute('role')} / ${s.slides[1]!.getAttribute('aria-roledescription')} / ${s.slides[1]!.getAttribute('aria-label')}`); });",
  },
);
