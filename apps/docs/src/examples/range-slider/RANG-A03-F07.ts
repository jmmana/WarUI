import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F07',
  'Reference markers and targets',
  'Reference markers show targets on the track.',
  {
    setup: ({ s }) => {
      s.markers = [
        { value: 50, label: 'Average' },
        { value: 90, label: 'Target' },
      ];
    },
    code: "s.markers = [{ value: 50, label: 'Average' }, { value: 90, label: 'Target' }];",
  },
);
