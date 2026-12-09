import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F12',
  'Headless carousel state, scroll-snap & virtualization engine (createCarouselController)',
  'createController() gives the same snap points with no DOM. Virtualization stays in the element.',
  {
    setup: ({ s, log, button }) => {
      s.slidesPerView = 2;
      s.slidesPerGroup = 2;
      button('Engine from this carousel', async () => {
        await s.updateComplete;
        const engine = s.createController();
        log(`snaps ${engine.state.snaps.join(', ')}`);
        engine.next();
        log(
          `engine index ${engine.state.index}, element still ${s.activeIndex}`,
        );
      });
    },
    code: "s.slidesPerView = 2;\ns.slidesPerGroup = 2;\nbutton('Engine from this carousel', async () => { await s.updateComplete; const engine = s.createController(); log(`snaps ${engine.state.snaps.join(', ')}`); engine.next(); log(`engine index ${engine.state.index}, element still ${s.activeIndex}`); });",
  },
);
