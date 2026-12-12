import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F02',
  "Logarithmic cue lookup for long transcripts",
  "Finding the active cue in a two-hour transcript reads only a few entries.",
  {
    props: {},
    run: async ({ s }) => {
      let reads = 0;
      const cues = Array.from({ length: 100000 }, (_, i) => ({
        get start() {
          reads++;
          return i;
        },
        end: i + 1,
      }));
    },
    code: "let reads = 0;\nconst cues = Array.from({ length: 100000 }, (_, i) => ({\n  get start() {\n    reads++;\n    return i;\n  },\n  end: i + 1,\n}));",
  },
);
