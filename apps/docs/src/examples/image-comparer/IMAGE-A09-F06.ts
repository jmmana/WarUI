import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A09-F06',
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
