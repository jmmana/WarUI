import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F11',
  'Value types: numbers, dates, times',
  'Numbers, dates and times share one model, with steps and formatting in their unit.',
  {
    attributes: [
      ['label', 'Window'],
      ['value', '20,80'],
    ],
    setup: ({ s, button }) => {
      button('Numbers', () => {
        s.type = 'number';
        s.min = 0;
        s.max = 100;
        s.value = [20, 80];
      });
      button('Dates', () => {
        s.type = 'date';
        s.min = '2028-02-01';
        s.max = '2028-03-31';
        s.value = ['2028-02-28', '2028-03-01'];
      });
      button('Times', () => {
        s.type = 'time';
        s.min = '00:00';
        s.max = '23:45';
        s.value = ['09:00', '17:30'];
      });
    },
    code: "button('Numbers', () => { s.type = 'number'; s.min = 0; s.max = 100; s.value = [20, 80]; });\nbutton('Dates', () => { s.type = 'date'; s.min = '2028-02-01'; s.max = '2028-03-31'; s.value = ['2028-02-28', '2028-03-01']; });\nbutton('Times', () => { s.type = 'time'; s.min = '00:00'; s.max = '23:45'; s.value = ['09:00', '17:30']; });",
  },
);
