import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F03',
  'Value formatting and units',
  'Format and unit change every number the slider shows.',
  {
    attributes: [
      ['label', 'Weight'],
      ['value', '20,80'],
      ['unit', 'kg'],
    ],
    setup: ({ s, button }) => {
      button('Currency EUR', () => {
        s.unit = '';
        s.currency = 'EUR';
      });
      button('Percentage', () => {
        s.currency = '';
        s.displayAs = 'percentage';
      });
      button('Template', () => {
        s.displayAs = 'value';
        s.format = '{value} pts';
      });
    },
    code: "button('Currency EUR', () => { s.unit = ''; s.currency = 'EUR'; });\nbutton('Percentage', () => { s.currency = ''; s.displayAs = 'percentage'; });\nbutton('Template', () => { s.displayAs = 'value'; s.format = '{value} pts'; });",
  },
);
