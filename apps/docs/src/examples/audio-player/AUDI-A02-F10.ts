import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F10',
  "Timestamped annotation pins",
  "Comment pins on the timeline that seek and announce when chosen.",
  {
    props: { annotations: [{ id: 'n1', time: 30, label: 'Great line' }] },
    run: async ({ s, u, q }) => {
      const pin = q('.pin');
      pin.click();
      await u();
    },
    code: "\nconst pin = q('.pin');\npin.click();\nawait u();\n",
  },
);
