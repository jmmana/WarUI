import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F02',
  "Automatic peak extraction with Web Audio",
  "Decodes the audio once and keeps a fixed number of peaks.",
  {
    props: {},
    run: async ({ s, stubFetch }) => {
      const restore = stubFetch({ 'a.mp3': new ArrayBuffer(8) });
      s.audioDecoder = () => Promise.resolve(new Float32Array([0, 0.5, -1, 0.25]));
      s.peakSamples = 2;
      const peaks = await s.generatePeaks();
      restore();
    },
    code: "\nconst restore = stubFetch({ 'a.mp3': new ArrayBuffer(8) });\ns.audioDecoder = () => Promise.resolve(new Float32Array([0, 0.5, -1, 0.25]));\ns.peakSamples = 2;\nconst peaks = await s.generatePeaks();\nrestore();\n",
  },
);
