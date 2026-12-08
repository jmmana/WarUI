import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F11',
  'Mouse wheel adjustment',
  'With wheel on, scrolling over a thumb moves it; a modifier can be required.',
  {
    attributes: [
      ['label', 'Wheel'],
      ['value', '20,80'],
      ['wheel', true],
    ],
    setup: ({ s, button }) => {
      button('Require Shift', () => {
        s.wheelModifier = 'shift';
      });
      button('No modifier', () => {
        s.wheelModifier = 'none';
      });
    },
    code: "button('Require Shift', () => { s.wheelModifier = 'shift'; });\nbutton('No modifier', () => { s.wheelModifier = 'none'; });",
  },
);
