import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F09',
  'Range bar with icons and images',
  'Icons or images sit at both ends of the bar.',
  {
    attributes: [
      ['label', 'Volume'],
      ['value', '20,80'],
      ['start-icon', '🔈'],
      ['end-icon', '🔊'],
    ],
    setup: ({ s, button }) => {
      button('Image', () => {
        s.startIcon =
          'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3"/></svg>';
      });
    },
    code: 'button(\'Image\', () => { s.startIcon = \'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3"/></svg>\'; });',
  },
);
