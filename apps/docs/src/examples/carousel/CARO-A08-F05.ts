import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F05',
  'Pagination indicator styles (dots, expanding-pill, bars, fraction, progress)',
  'Dots, an expanding pill, bars, a fraction and a progress meter.',
  {
    setup: ({ s, log, button }) => {
      for (const kind of [
        'bullets',
        'pill',
        'bars',
        'fraction',
        'progress',
      ] as const)
        button(kind, () => {
          s.pagination = kind;
          log(`pagination ${kind}`);
        });
      button('Next', () => s.next());
    },
    code: "for (const kind of ['bullets', 'pill', 'bars', 'fraction', 'progress'] as const) button(kind, () => { s.pagination = kind; log(`pagination ${kind}`); });\nbutton('Next', () => s.next());",
  },
);
