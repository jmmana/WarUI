import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F02',
  'Built-in localized ARIA labels & slide announcements (i18n dictionary)',
  'Built-in labels and announcements come in English and Spanish, and messages overrides any of them.',
  {
    setup: ({ s, log, button }) => {
      const report = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.arrow')]
            .map((b) => b.getAttribute('aria-label'))
            .join(' / ') +
            ' · ' +
            s.slides[0]!.getAttribute('aria-roledescription'),
        );
      button('Spanish', async () => {
        s.locale = 'es';
        await new Promise((done) => setTimeout(done, 200));
        report();
      });
      button('English', async () => {
        s.locale = 'en';
        await new Promise((done) => setTimeout(done, 200));
        report();
      });
      button('Override', async () => {
        s.messages = { carouselNext: 'Siguiente foto' };
        await s.updateComplete;
        report();
      });
    },
    code: "const report = () => log([...s.shadowRoot!.querySelectorAll('.arrow')].map((b) => b.getAttribute('aria-label')).join(' / ') + ' · ' + s.slides[0]!.getAttribute('aria-roledescription'));\nbutton('Spanish', async () => { s.locale = 'es'; await new Promise((done) => setTimeout(done, 200)); report(); });\nbutton('English', async () => { s.locale = 'en'; await new Promise((done) => setTimeout(done, 200)); report(); });\nbutton('Override', async () => { s.messages = { carouselNext: 'Siguiente foto' }; await s.updateComplete; report(); });",
  },
);
