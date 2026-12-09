import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F12',
  'Slide progress fraction & continuous scroll telemetry (war-scroll)',
  'war-scroll reports the position and the progress from 0 to 1 while the track moves.',
  {
    attributes: [['pagination', 'fraction']],
    setup: ({ s, log, button }) => {
      s.pagination = 'fraction';
      s.addEventListener('war-scroll', (event) =>
        log(
          `progress ${(event as CustomEvent<{ progress: number }>).detail.progress.toFixed(2)}`,
        ),
      );
      button('Next', () => s.next());
    },
    code: "s.pagination = 'fraction';\ns.addEventListener('war-scroll', (event) => log(`progress ${(event as CustomEvent<{ progress: number }>).detail.progress.toFixed(2)}`));\nbutton('Next', () => s.next());",
  },
);
