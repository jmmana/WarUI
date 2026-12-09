import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F12',
  'Descriptions of change over time',
  'The change since the start is summarised in words.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,80'],
      ['change-summary', true],
    ],
    setup: ({ s, log, button }) => {
      button('Change', () => s.setRange(35, 65));
      button('describeChanges()', () =>
        log(s.describeChanges() || 'no change'),
      );
    },
    code: "button('Change', () => s.setRange(35, 65));\nbutton('describeChanges()', () => log(s.describeChanges() || 'no change'));",
  },
);
