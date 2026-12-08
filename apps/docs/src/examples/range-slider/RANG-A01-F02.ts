import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F02',
  'Minimum and maximum bounds',
  'min and max clamp the values and can change while shown.',
  {
    attributes: [
      ['label', 'Budget'],
      ['value', '100,900'],
      ['min', '0'],
      ['max', '1000'],
      ['step', '10'],
    ],
    setup: ({ s, button }) => {
      button('Bounds 200 to 600', () => {
        s.min = 200;
        s.max = 600;
      });
      button('Try -50 and 5000', () => s.setRange(-50, 5000));
    },
    code: "button('Bounds 200 to 600', () => { s.min = 200; s.max = 600; });\nbutton('Try -50 and 5000', () => s.setRange(-50, 5000));",
  },
);
