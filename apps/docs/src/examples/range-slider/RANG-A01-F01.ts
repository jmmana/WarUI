import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F01',
  'Lower and upper value',
  'Both ends are held in order and one war-change event reports both. Drag either thumb.',
  {
    setup: ({ s, log, button }) => {
      button('Set swapped values 70, 30', () => {
        s.value = [70, 30];
      });
      button('Read value', () => log(s.getState().value));
    },
    code: "button('Set swapped values 70, 30', () => { s.value = [70, 30]; });\nbutton('Read value', () => log(s.getState().value));",
  },
);
