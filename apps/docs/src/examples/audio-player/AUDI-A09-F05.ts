import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F05',
  "Non-Latin numeral scripts",
  "Arabic-Indic, Devanagari and Thai digits in the timecode.",
  {
    props: {},
    run: async ({ s, F, u }) => {
      F.tick(65);
      for (const [system, text] of [['arab', '١:٠٥'], ['deva', '१:०५'], ['thai', '๑:๐๕']] as const) {
        s.numberingSystem = system;
        await u();
      }
    },
    code: "F.tick(65);\nfor (const [system, text] of [['arab', '\u0661:\u0660\u0665'], ['deva', '\u0967:\u0966\u096b'], ['thai', '\u0e51:\u0e50\u0e55']] as const) {\n  s.numberingSystem = system;\n  await u();\n}",
  },
);
