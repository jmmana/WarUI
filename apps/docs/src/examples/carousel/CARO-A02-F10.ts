import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F10',
  'Visual autoplay countdown progress bar & circular ring indicator',
  'autoplayIndicator shows the time left as a bar or a ring; both freeze when paused.',
  {
    attributes: [
      ['autoplay', true],
      ['loop', true],
      ['autoplay-indicator', 'bar'],
    ],
    setup: ({ s, log, button }) => {
      s.autoplay = true;
      s.autoplayDelay = 4000;
      for (const kind of ['bar', 'ring', 'none'] as const)
        button(kind, () => {
          s.autoplayIndicator = kind;
          log(`autoplayIndicator ${kind}`);
        });
      button('Pause or play', () => {
        if (s.playing) s.pause();
        else s.play();
        log(`playing ${s.playing}`);
      });
    },
    code: "s.autoplay = true;\ns.autoplayDelay = 4000;\nfor (const kind of ['bar', 'ring', 'none'] as const) button(kind, () => { s.autoplayIndicator = kind; log(`autoplayIndicator ${kind}`); });\nbutton('Pause or play', () => { if (s.playing) s.pause(); else s.play(); log(`playing ${s.playing}`); });",
  },
);
