import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F04',
  "Gapless playback and crossfade",
  "Starts the next track while the current one fades out.",
  {
    props: { crossfadeDuration: 5, playlist: [{ src: '1.mp3', title: 'One' }, { src: '2.mp3', title: 'Two' }, { src: '3.mp3', title: 'Three' }] },
    run: async ({ s, F, u }) => {
      await s.play();
      F.tick(96);
      await u();
      await u();
    },
    code: "\nawait s.play();\nF.tick(96);\nawait u();\nawait u();\n",
  },
);
