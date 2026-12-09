import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F09',
  'Edge fade-out gradient masks (edgeFade) for overflow affordance',
  'edgeFade softens the edges that still have slides beyond them.',
  {
    attributes: [['edge-fade', true]],
    setup: async ({ s, log, button }) => {
      s.slidesPerView = 2.5;
      s.edgeFade = true;
      button('Next', async () => {
        s.next();
        await new Promise((done) => setTimeout(done, 700));
        const view = s.shadowRoot!.querySelector('.viewport')!;
        log(
          `mask start ${s.style.getPropertyValue('--_fs')}, end ${s.style.getPropertyValue('--_fe')}; ${getComputedStyle(view).maskImage.slice(0, 40)}`,
        );
      });
      button('Toggle fade', async () => {
        s.edgeFade = !s.edgeFade;
        await s.updateComplete;
        log(`edgeFade ${s.edgeFade}`);
      });
    },
    code: "s.slidesPerView = 2.5;\ns.edgeFade = true;\nbutton('Next', async () => { s.next(); await new Promise((done) => setTimeout(done, 700)); const view = s.shadowRoot!.querySelector('.viewport')!; log(`mask start ${s.style.getPropertyValue('--_fs')}, end ${s.style.getPropertyValue('--_fe')}; ${getComputedStyle(view).maskImage.slice(0, 40)}`); });\nbutton('Toggle fade', async () => { s.edgeFade = !s.edgeFade; await s.updateComplete; log(`edgeFade ${s.edgeFade}`); });",
  },
);
