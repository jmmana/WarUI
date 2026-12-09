import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F07',
  'Mouse wheel & trackpad horizontal/vertical gesture navigation (mousewheel)',
  'With mousewheel on, a sideways trackpad swipe or shift plus wheel moves one slide.',
  {
    attributes: [['mousewheel', true]],
    setup: ({ s, log, button }) => {
      s.mousewheel = true;
      log(
        'Hold Shift and turn the wheel over the carousel, or swipe sideways on a trackpad.',
      );
      s.addEventListener('war-slide-change', (event) =>
        log(`cause: ${(event as CustomEvent<{ cause: string }>).detail.cause}`),
      );
      button('Toggle', () => {
        s.mousewheel = !s.mousewheel;
        log(`mousewheel ${s.mousewheel}`);
      });
    },
    code: "s.mousewheel = true;\nlog('Hold Shift and turn the wheel over the carousel, or swipe sideways on a trackpad.');\ns.addEventListener('war-slide-change', (event) => log(`cause: ${(event as CustomEvent<{ cause: string }>).detail.cause}`));\nbutton('Toggle', () => { s.mousewheel = !s.mousewheel; log(`mousewheel ${s.mousewheel}`); });",
  },
);
