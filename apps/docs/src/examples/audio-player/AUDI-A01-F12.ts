import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F12',
  "Persistent position and settings resume",
  "Remembers where the listener stopped and their volume and speed.",
  {
    props: { storageKey: 'ep1' },
    run: async ({ s, F, make }) => {
      F.tick(42);
      s.setVolume(0.4);
      s.setPlaybackRate(1.5);
      s.remove();
      const again = await make({ storageKey: 'ep1' });
      again.s.clearSavedState();
    },
    code: "\nF.tick(42);\ns.setVolume(0.4);\ns.setPlaybackRate(1.5);\ns.remove();\nconst again = await make({ storageKey: 'ep1' });\nagain.s.clearSavedState();\n",
  },
);
