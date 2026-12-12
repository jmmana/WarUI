import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F02',
  "Shuffle with a non-repeating order",
  "Fisher-Yates order that plays every track once.",
  {
    props: { playlist: Array.from({ length: 5 }, (_, i) => ({ src: `${i}.mp3`, title: `T${i}` })) },
    run: async ({ s }) => {
      s.toggleShuffle();
      const order = s.shuffleOrder;
      const seen = [s.activeTrackIndex];
      for (let i = 0; i < 4; i++) {
        s.nextTrack();
        seen.push(s.activeTrackIndex);
      }
    },
    code: "\ns.toggleShuffle();\nconst order = s.shuffleOrder;\nconst seen = [s.activeTrackIndex];\nfor (let i = 0; i < 4; i++) {\n  s.nextTrack();\n  seen.push(s.activeTrackIndex);\n}\n",
  },
);
