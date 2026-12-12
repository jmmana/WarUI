import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F12',
  "Headless playback controller",
  "State and ARIA props for your own markup.",
  {
    props: {},
    run: async ({ s, F, u, headless }) => {
      const c = headless({ media: F.media });
      c.getPlayButtonProps().onClick();
      await u();
      c.seek(40);
      c.getMuteButtonProps().onClick();
      c.destroy();
    },
    code: "const c = headless({ media: F.media });\nc.getPlayButtonProps().onClick();\nawait u();\nc.seek(40);\nc.getMuteButtonProps().onClick();\nc.destroy();",
  },
);
