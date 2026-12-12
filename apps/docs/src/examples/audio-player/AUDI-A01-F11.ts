import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F11',
  "Auto-pause coordination across players",
  "Starting one player pauses the others in the same group.",
  {
    props: { playbackGroup: 'podcast' },
    run: async ({ s, u, make }) => {
      const second = await make({ src: 'b.mp3', playbackGroup: 'podcast' });
      const other = second.s;
      await s.play();
      await other.play();
      await u();
      s.exclusivePlayback = false;
      await s.play();
    },
    code: "\nconst second = await make({ src: 'b.mp3', playbackGroup: 'podcast' });\nconst other = second.s;\nawait s.play();\nawait other.play();\nawait u();\ns.exclusivePlayback = false;\nawait s.play();\n",
  },
);
