import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F12',
  'Headless carousel gesture & physics engine (createCarouselController)',
  'createCarouselController keeps pages, limits and wrap-around with no DOM, to drive your own markup. Gestures and physics stay in the element.',
  {
    setup: async ({ stage, log, button, el }) => {
      const { createCarouselController } = await import('@warlockcode/warui');
      const engine = createCarouselController({
        count: 7,
        slidesPerView: 3,
        slidesPerGroup: 2,
        loop: true,
      });
      const own = el('p');
      stage.append(own);
      engine.subscribe((state) => {
        own.textContent = `my markup: page ${state.page + 1} of ${state.snaps.length}`;
      });
      button('next', () => {
        engine.next();
        log(engine.state);
      });
      button('prev', () => {
        engine.prev();
        log(engine.state);
      });
    },
    code: "const { createCarouselController } = await import('@warlockcode/warui');\nconst engine = createCarouselController({ count: 7, slidesPerView: 3, slidesPerGroup: 2, loop: true });\nconst own = el('p');\nstage.append(own);\nengine.subscribe((state) => { own.textContent = `my markup: page ${state.page + 1} of ${state.snaps.length}`; });\nbutton('next', () => { engine.next(); log(engine.state); });\nbutton('prev', () => { engine.prev(); log(engine.state); });",
  },
);
