import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F06',
  'Numbering systems and digits',
  'Counter digits change with the numbering system; the index stays a number.',
  {
    setup: ({ s, log, button }) => {
      for (const system of ['latn', 'arab', 'thai'])
        button(system, () => {
          s.numberingSystem = system;
          s.open();
        });
      button('Index', () => log(s.index));
    },
    code: "for (const system of ['latn', 'arab', 'thai']) button(system, () => { s.numberingSystem = system; s.open(); });\nbutton('Index', () => log(s.index));",
  },
);
