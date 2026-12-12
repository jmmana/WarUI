import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A05-F09',
  "Keyboard shortcut help",
  "A question mark opens a cheat sheet; Escape closes it.",
  {
    props: {},
    run: async ({ s, press }) => {
      await press('', '?');
      await press('', 'Escape');
      s.enableHotkeys = false;
      await press('', '?');
    },
    code: "await press('', '?');\nawait press('', 'Escape');\ns.enableHotkeys = false;\nawait press('', '?');",
  },
);
