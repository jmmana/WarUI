import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F06',
  "Live microphone and MediaStream visualization",
  "Plays and visualizes a live stream instead of a file.",
  {
    props: { liveMode: true, visualizer: 'spectrum' },
    run: async ({ s, u }) => {
      const stream = { id: 'mic' } as unknown as MediaStream;
      s.srcObject = stream;
      await u();
    },
    code: "\nconst stream = { id: 'mic' } as unknown as MediaStream;\ns.srcObject = stream;\nawait u();\n",
  },
);
