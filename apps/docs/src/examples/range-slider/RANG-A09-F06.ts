import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F06',
  'Numbering systems and digits',
  'Digits change with the numbering system while values stay plain numbers.',
  {
    setup: ({ s, log, button }) => {
      for (const system of ['latn', 'arab', 'thai', 'deva'])
        button(system, () => {
          s.numberingSystem = system;
        });
      button('Value', () => log(s.getState().value));
    },
    code: "for (const system of ['latn', 'arab', 'thai', 'deva']) button(system, () => { s.numberingSystem = system; });\nbutton('Value', () => log(s.getState().value));",
  },
);
