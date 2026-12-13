import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F12',
  "Localized metadata fallback and safe filenames",
  "Untitled tracks get a localized name; bidi controls never reach the filename.",
  {
    props: { showDownloadButton: true },
    run: async ({ s, u }) => {
      s.trackTitle = '\u202Eevil/name';
      s.download();
      s.trackTitle = 'مرحبا';
      s.download();
      s.trackTitle = '';
      s.locale = 'es';
      await u();
      s.download();
    },
    code: "s.trackTitle = '\\u202Eevil/name';\ns.download();\ns.trackTitle = '\u0645\u0631\u062d\u0628\u0627';\ns.download();\ns.trackTitle = '';\ns.locale = 'es';\nawait u();\ns.download();",
  },
);
