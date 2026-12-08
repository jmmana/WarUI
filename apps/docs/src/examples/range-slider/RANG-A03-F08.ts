import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F08',
  'Histogram behind the track',
  'A histogram behind the track highlights the bars inside the range.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,60'],
      ['bins', '20'],
    ],
    setup: ({ s, button }) => {
      s.data = Array.from(
        { length: 400 },
        (_, i) => ((i * 37) % 100) * ((i % 3) / 2),
      );
      button('10 bins', () => {
        s.bins = 10;
      });
    },
    code: "s.data = Array.from({ length: 400 }, (_, i) => (i * 37) % 100 * ((i % 3) / 2));\nbutton('10 bins', () => { s.bins = 10; });",
  },
);
