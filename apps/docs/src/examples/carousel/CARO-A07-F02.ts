import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F02',
  'Semantic slide group roles & "X of Y" positional labeling (aria-roledescription="slide")',
  'Each slide is a group labelled with its position, kept current as slides are added.',
  {
    setup: ({ s, log, button, el }) => {
      const report = () =>
        log(
          s.slides.map((slide) => slide.getAttribute('aria-label')).join(' | '),
        );
      button('Read labels', report);
      button('Add a slide', async () => {
        s.append(el('div', 'Extra'));
        await new Promise((done) => setTimeout(done, 50));
        report();
      });
    },
    code: "const report = () => log(s.slides.map((slide) => slide.getAttribute('aria-label')).join(' | '));\nbutton('Read labels', report);\nbutton('Add a slide', async () => { s.append(el('div', 'Extra')); await new Promise((done) => setTimeout(done, 50)); report(); });",
  },
);
