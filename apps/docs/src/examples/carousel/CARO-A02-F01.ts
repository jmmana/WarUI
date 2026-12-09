import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F01',
  'Touch & mouse pointer drag scrubbing with velocity momentum physics',
  'Drag with a mouse (or swipe by touch); a fast flick carries further and the track settles on a snap.',
  {
    setup: ({ s, log, button }) => {
      s.slidesPerView = 1.3;
      s.addEventListener('war-slide-change', (event) =>
        log(`cause: ${(event as CustomEvent<{ cause: string }>).detail.cause}`),
      );
      button('Drag off', () => {
        s.draggable = false;
        log('draggable false: the pointer no longer drags');
      });
      button('Drag on', () => {
        s.draggable = true;
        log('draggable true');
      });
    },
    code: "s.slidesPerView = 1.3;\ns.addEventListener('war-slide-change', (event) => log(`cause: ${(event as CustomEvent<{ cause: string }>).detail.cause}`));\nbutton('Drag off', () => { s.draggable = false; log('draggable false: the pointer no longer drags'); });\nbutton('Drag on', () => { s.draggable = true; log('draggable true'); });",
  },
);
