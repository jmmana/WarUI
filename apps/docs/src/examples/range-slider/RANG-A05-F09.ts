import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F09',
  'Warnings and soft limits',
  'A soft limit warns without blocking the value.',
  {
    attributes: [
      ['label', 'Speed'],
      ['value', '20,60'],
      ['warn-message', 'Values outside 10–90 may be slow.'],
    ],
    setup: ({ s, button }) => {
      s.warn = [10, 90];
      button('Go outside', () => s.setRange(5, 95));
    },
    code: "s.warn = [10, 90];\nbutton('Go outside', () => s.setRange(5, 95));",
  },
);
