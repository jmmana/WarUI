import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F10',
  "Control visibility flags",
  "Show or hide each part of the player.",
  {
    props: {},
    run: async ({ s, u }) => {
      s.showSpeed = true;
      s.showSkipButtons = true;
      s.showDownloadButton = true;
      await u();
      s.showVolume = false;
      s.showTime = false;
      s.showArtwork = false;
      await u();
    },
    code: "s.showSpeed = true;\ns.showSkipButtons = true;\ns.showDownloadButton = true;\nawait u();\ns.showVolume = false;\ns.showTime = false;\ns.showArtwork = false;\nawait u();",
  },
);
