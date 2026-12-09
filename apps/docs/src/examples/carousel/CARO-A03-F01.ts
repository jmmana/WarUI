import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F01',
  'Previous & Next navigation arrow buttons with customizable placement',
  'Arrows can sit over the slides, outside them, below them or in one pill.',
  {
    setup: ({ s, log, button }) => {
      for (const placement of ['overlay', 'outside', 'bottom', 'pill'] as const)
        button(placement, () => {
          s.arrowPlacement = placement;
          log(`arrowPlacement ${placement}`);
        });
      button('Hide arrows', () => {
        s.arrows = !s.arrows;
        log(`arrows ${s.arrows}`);
      });
    },
    code: "for (const placement of ['overlay', 'outside', 'bottom', 'pill'] as const) button(placement, () => { s.arrowPlacement = placement; log(`arrowPlacement ${placement}`); });\nbutton('Hide arrows', () => { s.arrows = !s.arrows; log(`arrows ${s.arrows}`); });",
  },
);
