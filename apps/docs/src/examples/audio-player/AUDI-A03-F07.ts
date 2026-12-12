import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A03-F07',
  "Caption and transcript language switcher",
  "Switches the loaded cues between language tracks.",
  {
    props: { tracks: [{ srclang: 'en', src: 'en.vtt' }, { srclang: 'es', src: 'es.vtt' }] },
    run: async ({ s, stubFetch }) => {
      const restore = stubFetch({
        'en.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nHello',
        'es.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nHola',
      });
      await s.setCaptionTrack('en');
      await s.setCaptionTrack('es');
      restore();
    },
    code: "\nconst restore = stubFetch({\n  'en.vtt': 'WEBVTT\\n\\n00:00:00.000 --> 00:00:05.000\\nHello',\n  'es.vtt': 'WEBVTT\\n\\n00:00:00.000 --> 00:00:05.000\\nHola',\n});\nawait s.setCaptionTrack('en');\nawait s.setCaptionTrack('es');\nrestore();\n",
  },
);
