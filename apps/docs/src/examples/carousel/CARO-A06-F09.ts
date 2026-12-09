import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A06-F09',
  'Runtime lang and dir mutation reactivity without losing active slide',
  'Changing lang or dir at run time relabels the carousel and keeps the active slide.',
  {
    setup: ({ s, log, button }) => {
      const report = () =>
        log(
          `slide ${s.activeIndex + 1}, ${s.slides[s.activeIndex]!.getAttribute('aria-label')}`,
        );
      button('Go to 3', () => {
        s.goTo(2);
      });
      button('Switch to Spanish', async () => {
        s.locale = 'es';
        await new Promise((done) => setTimeout(done, 300));
        report();
      });
      button('Switch direction', async () => {
        s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl';
        s.requestUpdate();
        await new Promise((done) => setTimeout(done, 300));
        report();
      });
    },
    code: "const report = () => log(`slide ${s.activeIndex + 1}, ${s.slides[s.activeIndex]!.getAttribute('aria-label')}`);\nbutton('Go to 3', () => { s.goTo(2); });\nbutton('Switch to Spanish', async () => { s.locale = 'es'; await new Promise((done) => setTimeout(done, 300)); report(); });\nbutton('Switch direction', async () => { s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl'; s.requestUpdate(); await new Promise((done) => setTimeout(done, 300)); report(); });",
  },
);
