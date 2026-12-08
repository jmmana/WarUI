import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F09',
  'Open-ended ranges',
  'A thumb at an open end means no limit: it reads Any and the value is null.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,100'],
      ['open-end', true],
      ['open-start', true],
    ],
    setup: ({ s, log, button }) => {
      button('Read value', () => log(s.getState().value));
    },
    code: "button('Read value', () => log(s.getState().value));",
  },
);
