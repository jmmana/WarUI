import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F10',
  'Track edge inset padding (paddingStart / paddingEnd) for full-bleed scroll tracks',
  'Padding at the track edges lets the first and last slide line up with the page grid.',
  {
    setup: async ({ s, log, button }) => {
      s.slidesPerView = 2;
      s.paddingStart = 48;
      s.paddingEnd = 48;
      button('Read the inset', () => {
        const view = s
          .shadowRoot!.querySelector('.viewport')!
          .getBoundingClientRect();
        log(
          `first slide starts ${Math.round(s.slides[0]!.getBoundingClientRect().left - view.left)}px from the edge (paddingStart ${s.paddingStart})`,
        );
      });
      button('No inset', async () => {
        s.paddingStart = 0;
        s.paddingEnd = 0;
        await s.updateComplete;
        log('paddingStart 0');
      });
    },
    code: "s.slidesPerView = 2;\ns.paddingStart = 48;\ns.paddingEnd = 48;\nbutton('Read the inset', () => {\n  const view = s.shadowRoot!.querySelector('.viewport')!.getBoundingClientRect();\n  log(`first slide starts ${Math.round(s.slides[0]!.getBoundingClientRect().left - view.left)}px from the edge (paddingStart ${s.paddingStart})`);\n});\nbutton('No inset', async () => { s.paddingStart = 0; s.paddingEnd = 0; await s.updateComplete; log('paddingStart 0'); });",
  },
);
