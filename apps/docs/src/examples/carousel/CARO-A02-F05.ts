import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F05',
  'Ken Burns subtle pan-and-zoom motion on active image slides',
  'kenBurns slowly pans and zooms the picture of the active slide only.',
  {
    attributes: [['ken-burns', true]],
    setup: ({ s, log, button }) => {
      s.kenBurns = true;
      button('Read the animation', () =>
        log(
          `active picture: ${getComputedStyle(s.slides[s.activeIndex]!.querySelector('img')!).animationName}`,
        ),
      );
      button('Next', () => {
        s.next();
        log(`slide ${s.activeIndex + 1}`);
      });
      button('Toggle', () => {
        s.kenBurns = !s.kenBurns;
        log(`kenBurns ${s.kenBurns}`);
      });
    },
    code: "s.kenBurns = true;\nbutton('Read the animation', () => log(`active picture: ${getComputedStyle(s.slides[s.activeIndex]!.querySelector('img')!).animationName}`));\nbutton('Next', () => { s.next(); log(`slide ${s.activeIndex + 1}`); });\nbutton('Toggle', () => { s.kenBurns = !s.kenBurns; log(`kenBurns ${s.kenBurns}`); });",
  },
);
