import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F07',
  "Per-language transcript switching",
  "Each language track is marked with its own lang attribute.",
  {
    props: { showTranscript: true, tracks: [{ srclang: 'en', src: 'en.vtt' }, { srclang: 'ar', src: 'ar.vtt' }] },
    run: async ({ s, u, stubFetch }) => {
      const restore = stubFetch({
        'en.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nHello',
        'ar.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nمرحبا',
      });
      await s.setCaptionTrack('en');
      await u();
      await s.setCaptionTrack('ar');
      await u();
      restore();
    },
    code: "const restore = stubFetch({\n  'en.vtt': 'WEBVTT\\n\\n00:00:00.000 --> 00:00:05.000\\nHello',\n  'ar.vtt': 'WEBVTT\\n\\n00:00:00.000 --> 00:00:05.000\\n\u0645\u0631\u062d\u0628\u0627',\n});\nawait s.setCaptionTrack('en');\nawait u();\nawait s.setCaptionTrack('ar');\nawait u();\nrestore();",
  },
);
