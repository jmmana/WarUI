import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F06',
  'Numbering systems and digits',
  'Digits follow the numbering system while data stays plain numbers.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      for (const system of ['latn', 'arab', 'deva'])
        button(system, () => {
          s.numberingSystem = system;
          log(s.format(2027));
        });
    },
    code: "show();\nfor (const system of ['latn', 'arab', 'deva']) button(system, () => { s.numberingSystem = system; log(s.format(2027)); });",
  },
);
