import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F05',
  "Angular imperative control",
  "The queue and transport are driven through methods an Angular service can call.",
  {
    props: { playlist: [{ src: '1.mp3', title: 'One' }, { src: '2.mp3', title: 'Two' }] },
    run: async ({ s, u }) => {
      s.selectTrack(1);
      await u();
      s.moveTrack(1, 0);
      await s.play();
    },
    code: "s.selectTrack(1);\nawait u();\ns.moveTrack(1, 0);\nawait s.play();",
  },
);
