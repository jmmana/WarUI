import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F04',
  'Arrow placement & visual variants (overlay, outside, bottom-bar, floating-pill)',
  'Placement values overlay, outside, bottom and pill move the arrows.',
  {
    setup: ({ s, log, button }) => {
      for (const placement of ['overlay', 'outside', 'bottom', 'pill'] as const)
        button(placement, () => {
          s.arrowPlacement = placement;
          log(`arrowPlacement ${placement}`);
        });
    },
    code: "for (const placement of ['overlay', 'outside', 'bottom', 'pill'] as const) button(placement, () => { s.arrowPlacement = placement; log(`arrowPlacement ${placement}`); });",
  },
);
