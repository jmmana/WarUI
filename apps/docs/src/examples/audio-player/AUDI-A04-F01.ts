import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A04-F01',
  "Playlist with next and previous",
  "A queue with next, previous and direct selection.",
  {
    props: { playlist: [{ src: '1.mp3', title: 'One' }, { src: '2.mp3', title: 'Two' }, { src: '3.mp3', title: 'Three' }] },
    run: async ({ s, F, u }) => {
      s.nextTrack();
      await u();
      s.previousTrack();
      await u();
      s.selectTrack(2);
      await u();
      await s.play();
      F.end();
      await u();
    },
    code: "\ns.nextTrack();\nawait u();\ns.previousTrack();\nawait u();\ns.selectTrack(2);\nawait u();\nawait s.play();\nF.end();\nawait u();\n",
  },
);
