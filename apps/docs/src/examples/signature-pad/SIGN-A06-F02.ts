import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F02',
  'Typed signature fonts',
  'A typed name is shown in the chosen script font.',
  {
    attributes: [
      ['mode', 'type'],
      ['typed-name', 'Ada Lovelace'],
    ],
    setup: ({ s, button }) => {
      for (const font of ['cursive', 'fantasy', 'serif'])
        button(font, () => {
          s.font = font;
        });
    },
    code: "for (const font of ['cursive', 'fantasy', 'serif']) button(font, () => { s.font = font; });",
  },
);
