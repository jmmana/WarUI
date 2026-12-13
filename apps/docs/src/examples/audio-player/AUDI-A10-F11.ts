import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F11',
  "Global defaults provider",
  "Set defaults once for every player created afterwards.",
  {
    props: {},
    run: async ({ s, make, model }) => {
      model.audioPlayerConfigure({ volume: 0.3, skipForwardSeconds: 45 });
      const other = await make({});
      model.audioPlayerConfigure({ volume: 1, skipForwardSeconds: 30 });
      const normal = await make({});
    },
    code: "model.audioPlayerConfigure({ volume: 0.3, skipForwardSeconds: 45 });\nconst other = await make({});\nmodel.audioPlayerConfigure({ volume: 1, skipForwardSeconds: 30 });\nconst normal = await make({});",
  },
);
