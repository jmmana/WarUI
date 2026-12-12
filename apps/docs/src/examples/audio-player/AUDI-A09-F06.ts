import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F06',
  "Locale-aware release date",
  "The published date follows the locale and calendar.",
  {
    props: { publishedAt: '2026-12-01', timeZone: 'UTC', trackTitle: 'Ep' },
    run: async ({ s, u }) => {
      s.locale = 'es';
      await u();
    },
    code: "s.locale = 'es';\nawait u();",
  },
);
