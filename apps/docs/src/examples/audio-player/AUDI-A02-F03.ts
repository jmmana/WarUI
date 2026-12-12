import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F03',
  "Pre-computed peaks for instant waveforms",
  "Passing peaks draws the waveform at once without decoding anything.",
  {
    props: { peaks: [0.1, 0.9, 0.4] },
    run: async ({ s, u }) => {
      let fetched = 0;
      const g = globalThis as unknown as { fetch: unknown };
      const original = g.fetch;
      g.fetch = () => {
        fetched++;
        return Promise.reject(new Error('unexpected'));
      };
      s.autoGeneratePeaks = true;
      s.src = 'b.mp3';
      await u();
      g.fetch = original;
    },
    code: "\nlet fetched = 0;\nconst g = globalThis as unknown as { fetch: unknown };\nconst original = g.fetch;\ng.fetch = () => {\n  fetched++;\n  return Promise.reject(new Error('unexpected'));\n};\ns.autoGeneratePeaks = true;\ns.src = 'b.mp3';\nawait u();\ng.fetch = original;\n",
  },
);
