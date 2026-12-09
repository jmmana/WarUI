import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F06',
  'Labels above, below and inline',
  'The label sits above, below, at the start or inline with the value.',
  {
    setup: ({ s, button }) => {
      for (const place of ['top', 'bottom', 'start', 'inline'] as const)
        button(place, () => {
          s.labelPosition = place;
        });
    },
    code: "for (const place of ['top', 'bottom', 'start', 'inline'] as const) button(place, () => { s.labelPosition = place; });",
  },
);
