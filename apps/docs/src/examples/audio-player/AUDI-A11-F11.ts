import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F11',
  "Cross-tab playback sync",
  "Starting playback in one tab pauses the other.",
  {
    props: { crossTabSync: true, exclusivePlayback: false, syncChannel: 'test-audio-sync' },
    run: async ({ s, make }) => {
      const other = await make({ crossTabSync: true, exclusivePlayback: false, syncChannel: 'test-audio-sync' });
      await s.play();
      await other.s.play();
      await new Promise((done) => setTimeout(done, 30));
    },
    code: "const other = await make({ crossTabSync: true, exclusivePlayback: false, syncChannel: 'test-audio-sync' });\nawait s.play();\nawait other.s.play();\nawait new Promise((done) => setTimeout(done, 30));",
  },
);
