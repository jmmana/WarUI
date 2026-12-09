import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F03',
  'High-contrast theme',
  'The high-contrast theme strengthens borders and rail.',
  {
    setup: ({ s, button }) => {
      button('High contrast', () => {
        s.theme = 'high-contrast';
      });
      button('Auto', () => {
        s.theme = 'auto';
      });
    },
    code: "button('High contrast', () => { s.theme = 'high-contrast'; });\nbutton('Auto', () => { s.theme = 'auto'; });",
  },
);
