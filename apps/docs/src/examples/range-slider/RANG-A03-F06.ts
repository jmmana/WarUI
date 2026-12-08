import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F06',
  'Filled range and segment colours',
  'The filled part and each segment can take their own colour.',
  {
    attributes: [
      ['label', 'Bands'],
      ['value', '30,70'],
    ],
    setup: ({ s, button }) => {
      button('Fill outside', () => {
        s.fill = 'outside';
      });
      button('Segments', () => {
        s.segments = [
          { tone: 'danger' },
          { tone: 'success' },
          { tone: 'warning' },
        ];
      });
    },
    code: "button('Fill outside', () => { s.fill = 'outside'; });\nbutton('Segments', () => { s.segments = [{ tone: 'danger' }, { tone: 'success' }, { tone: 'warning' }]; });",
  },
);
