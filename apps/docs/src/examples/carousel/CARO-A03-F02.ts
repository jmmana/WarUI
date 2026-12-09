import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F02',
  'Multiple pagination indicator styles (bullets, fraction, progress, lines, numbers)',
  'pagination switches between five indicator styles over the same pages.',
  {
    setup: ({ s, log, button }) => {
      for (const kind of [
        'bullets',
        'fraction',
        'progress',
        'lines',
        'numbers',
      ] as const)
        button(kind, () => {
          s.pagination = kind;
          log(`pagination ${kind}`);
        });
      button('Next', () => {
        s.next();
        log(`page ${s.getState().page + 1} of ${s.getState().pages}`);
      });
    },
    code: "for (const kind of ['bullets', 'fraction', 'progress', 'lines', 'numbers'] as const) button(kind, () => { s.pagination = kind; log(`pagination ${kind}`); });\nbutton('Next', () => { s.next(); log(`page ${s.getState().page + 1} of ${s.getState().pages}`); });",
  },
);
