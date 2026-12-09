import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A09-F06',
  'Numbering systems and digits',
  'numbering-system chooses the digits.',
  {
    setup: ({ s, log, button }) => {
      for (const system of ['latn', 'arab', 'deva'])
        button(system, () => {
          s.numberingSystem = system;
          log(s.format(1234));
        });
    },
    code: "for (const system of ['latn', 'arab', 'deva']) button(system, () => { s.numberingSystem = system; log(s.format(1234)); });",
  },
);
