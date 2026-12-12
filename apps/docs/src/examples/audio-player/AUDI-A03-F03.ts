import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F03',
  "Synchronized transcript panel",
  "Loads WebVTT or SRT and highlights the line being spoken.",
  {
    props: { showTranscript: true },
    run: async ({ s, F, u, qa, stubFetch }) => {
      const restore = stubFetch({ 't.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nHello\n\n00:00:05.000 --> 00:00:10.000\nWorld' });
      s.transcriptSrc = 't.vtt';
      await u();
      await u();
      F.tick(6);
      await u();
      qa('.transcript li button')[0]!.click();
      restore();
    },
    code: "\nconst restore = stubFetch({ 't.vtt': 'WEBVTT\\n\\n00:00:00.000 --> 00:00:05.000\\nHello\\n\\n00:00:05.000 --> 00:00:10.000\\nWorld' });\ns.transcriptSrc = 't.vtt';\nawait u();\nawait u();\nF.tick(6);\nawait u();\nqa('.transcript li button')[0]!.click();\nrestore();\n",
  },
);
