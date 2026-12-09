import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A05-F02',
  'Automatic inert & aria-hidden isolation on off-screen slides',
  'Slides outside the viewport are inert and hidden from assistive technology, so focus cannot reach them.',
  {
    setup: ({ s, log, button }) => {
      const report = () =>
        log(
          s.slides
            .map(
              (slide, i) =>
                `${i + 1}:${slide.hasAttribute('inert') ? 'inert' : 'live'}`,
            )
            .join(' '),
        );
      button('Which are inert?', report);
      button('Next', async () => {
        s.next();
        await new Promise((done) => setTimeout(done, 700));
        report();
      });
      button('Allow all', async () => {
        s.hideOffscreenSlides = false;
        await s.updateComplete;
        report();
      });
    },
    code: "const report = () => log(s.slides.map((slide, i) => `${i + 1}:${slide.hasAttribute('inert') ? 'inert' : 'live'}`).join(' '));\nbutton('Which are inert?', report);\nbutton('Next', async () => { s.next(); await new Promise((done) => setTimeout(done, 700)); report(); });\nbutton('Allow all', async () => { s.hideOffscreenSlides = false; await s.updateComplete; report(); });",
  },
);
