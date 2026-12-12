import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F11',
  "Waveform zoom and pan",
  "Zoom up to 8x; the view follows the playhead.",
  {
    props: { peaks: Array.from({ length: 100 }, (_, i) => i / 100), zoomLevel: 4 },
    run: async ({ s, F, u }) => {
      s.setZoom(20);
      s.setZoom(4);
      F.tick(80);
      await u();
      s.autoScrollZoom = false;
    },
    code: "\ns.setZoom(20);\ns.setZoom(4);\nF.tick(80);\nawait u();\ns.autoScrollZoom = false;\n",
  },
);
