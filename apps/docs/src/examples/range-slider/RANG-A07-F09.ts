import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F09',
  'High contrast and forced colours',
  'In forced colours the rail, bar and thumbs use system colours and stay visible.',
  {
    setup: ({ s, button }) => {
      button('Preview forced colours', () => {
        s.forcedColors = s.forcedColors === 'active' ? 'auto' : 'active';
      });
    },
    code: "button('Preview forced colours', () => { s.forcedColors = s.forcedColors === 'active' ? 'auto' : 'active'; });",
  },
);
