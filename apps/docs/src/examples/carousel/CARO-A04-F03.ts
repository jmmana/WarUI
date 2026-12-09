import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F03',
  'Integrated fullscreen lightbox gallery launcher (enableLightbox)',
  'Clicking a picture opens the slides in a war-lightbox, which stays in step with the carousel.',
  {
    attributes: [
      ['enable-lightbox', true],
      ['lightbox-mode', 'dock'],
    ],
    setup: ({ s, log, button }) => {
      s.enableLightbox = true;
      s.lightboxMode = 'dock';
      log('Click a picture.');
      button('Open picture 2', async () => {
        s.goTo(1);
        s.slides[1]!.querySelector('img')!.click();
        await new Promise((done) => setTimeout(done, 300));
        log(
          `lightbox open: ${s.shadowRoot!.querySelector('war-lightbox')?.hasAttribute('open')}`,
        );
      });
    },
    code: "s.enableLightbox = true;\ns.lightboxMode = 'dock';\nlog('Click a picture.');\nbutton('Open picture 2', async () => { s.goTo(1); s.slides[1]!.querySelector('img')!.click(); await new Promise((done) => setTimeout(done, 300)); log(`lightbox open: ${s.shadowRoot!.querySelector('war-lightbox')?.hasAttribute('open')}`); });",
  },
);
