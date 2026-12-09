import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F08',
  'Accessible Previous / Next arrow buttons with boundary disabled states (WCAG 2.2)',
  'The arrows are named buttons, disabled at the ends of a finite carousel.',
  {
    setup: ({ s, log, button }) => {
      const report = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.arrow')]
            .map(
              (b) =>
                `${b.getAttribute('aria-label')}: ${b.getAttribute('aria-disabled')}`,
            )
            .join(', '),
        );
      button('At the start', report);
      button('Go to the end', async () => {
        s.goTo(s.slideTotal - 1);
        await s.updateComplete;
        report();
      });
    },
    code: "const report = () => log([...s.shadowRoot!.querySelectorAll('.arrow')].map((b) => `${b.getAttribute('aria-label')}: ${b.getAttribute('aria-disabled')}`).join(', '));\nbutton('At the start', report);\nbutton('Go to the end', async () => { s.goTo(s.slideTotal - 1); await s.updateComplete; report(); });",
  },
);
