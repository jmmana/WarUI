import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F11',
  'Slide impression & dwell-time telemetry events (war-slide-view)',
  'war-slide-view reports how long each slide was active. Nothing is sent anywhere.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-slide-view', (event) => {
        const d = (event as CustomEvent<{ index: number; dwell: number }>)
          .detail;
        log(`slide ${d.index + 1} viewed for ${(d.dwell / 1000).toFixed(1)}s`);
      });
      button('Next', () => s.next());
    },
    code: "s.addEventListener('war-slide-view', (event) => { const d = (event as CustomEvent<{ index: number; dwell: number }>).detail; log(`slide ${d.index + 1} viewed for ${(d.dwell / 1000).toFixed(1)}s`); });\nbutton('Next', () => s.next());",
  },
);
