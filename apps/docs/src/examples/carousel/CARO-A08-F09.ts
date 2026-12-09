import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F09',
  'Inactive slide depth treatments (dim, blur, scale, none) for peek & coverflow layouts',
  'inactive dims, blurs or shrinks the slides that are not centred.',
  {
    attributes: [
      ['center-mode', true],
      ['inactive', 'dim'],
    ],
    setup: ({ s, log, button }) => {
      s.centerMode = true;
      s.slidesPerView = 2;
      for (const kind of ['dim', 'blur', 'scale', 'none'] as const)
        button(kind, () => {
          s.inactive = kind;
          log(`inactive ${kind}`);
        });
      button('Next', () => s.next());
    },
    code: "s.centerMode = true;\ns.slidesPerView = 2;\nfor (const kind of ['dim', 'blur', 'scale', 'none'] as const) button(kind, () => { s.inactive = kind; log(`inactive ${kind}`); });\nbutton('Next', () => s.next());",
  },
);
