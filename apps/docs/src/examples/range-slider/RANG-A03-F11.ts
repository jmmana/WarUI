import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F11',
  'Date and time axis',
  'A time axis picks readable date labels for the span.',
  {
    attributes: [
      ['label', 'Timeline'],
      ['type', 'date'],
      ['axis', 'date'],
      ['min', '2026-01-01'],
      ['max', '2026-12-31'],
      ['value', '2026-03-01,2026-06-30'],
    ],
    setup: ({ s, button }) => {
      button('One week', () => {
        s.min = '2026-03-01';
        s.max = '2026-03-08';
      });
    },
    code: "button('One week', () => { s.min = '2026-03-01'; s.max = '2026-03-08'; });",
  },
);
