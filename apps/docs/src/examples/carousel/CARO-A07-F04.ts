import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F04',
  'Autoplay mandatory Pause/Play button & automatic pause on hover/focus (WCAG 2.2.2)',
  'Autoplay has a pause button, and with reduced motion it does not start until asked.',
  {
    attributes: [
      ['autoplay', true],
      ['loop', true],
    ],
    setup: ({ s, log, button }) => {
      s.autoplayDelay = 1500;
      const report = () =>
        log(
          `playing ${s.playing}, button "${s.shadowRoot!.querySelector('.play')!.getAttribute('aria-label')}"`,
        );
      button('Reduce motion', async () => {
        s.motion = 'reduce';
        await s.updateComplete;
        report();
      });
      button('Press the button', async () => {
        s.shadowRoot!.querySelector<HTMLElement>('.play')!.click();
        await s.updateComplete;
        report();
      });
      button('State', report);
    },
    code: "s.autoplayDelay = 1500;\nconst report = () => log(`playing ${s.playing}, button \"${s.shadowRoot!.querySelector('.play')!.getAttribute('aria-label')}\"`);\nbutton('Reduce motion', async () => { s.motion = 'reduce'; await s.updateComplete; report(); });\nbutton('Press the button', async () => { s.shadowRoot!.querySelector<HTMLElement>('.play')!.click(); await s.updateComplete; report(); });\nbutton('State', report);",
  },
);
