import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F12',
  "Headless audio engine",
  "Drive your own markup with state and ARIA props.",
  {
    props: {},
    run: async ({ s, F, headless }) => {
      let changes = 0;
      const c = headless({ media: F.media, onChange: () => changes++ });
      await F.media.play();
      F.tick(5);
      c.destroy();
      const after = changes;
      F.tick(6);
    },
    code: "let changes = 0;\nconst c = headless({ media: F.media, onChange: () => changes++ });\nawait F.media.play();\nF.tick(5);\nc.destroy();\nconst after = changes;\nF.tick(6);",
  },
);
