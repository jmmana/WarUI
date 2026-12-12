import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A07-F01',
  "Region landmark with an accessible name",
  "The player is a labelled region.",
  {
    props: { label: 'Podcast player' },
    run: async ({ s, u }) => {
      s.label = '';
      s.trackTitle = 'Episode 9';
      await u();
      s.ariaLabelledby = 'heading';
      await u();
    },
    code: "s.label = '';\ns.trackTitle = 'Episode 9';\nawait u();\ns.ariaLabelledby = 'heading';\nawait u();",
  },
);
