import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F11',
  "Peak cache persistence",
  "Peaks are computed once and reused across players.",
  {
    props: {},
    run: async ({ s, stubFetch, make }) => {
      const restore = stubFetch({ 'a.mp3': new ArrayBuffer(8) });
      s.audioDecoder = () => Promise.resolve(new Float32Array([0, 0.5, -1, 0.25]));
      s.peakSamples = 2;
      await s.generatePeaks();
      restore();
      const second = await make({ autoGeneratePeaks: true });
      (customElements.get('war-audio-player') as unknown as { clearPeakCache: () => void }).clearPeakCache();
    },
    code: "const restore = stubFetch({ 'a.mp3': new ArrayBuffer(8) });\ns.audioDecoder = () => Promise.resolve(new Float32Array([0, 0.5, -1, 0.25]));\ns.peakSamples = 2;\nawait s.generatePeaks();\nrestore();\nconst second = await make({ autoGeneratePeaks: true });\n(customElements.get('war-audio-player') as unknown as { clearPeakCache: () => void }).clearPeakCache();",
  },
);
