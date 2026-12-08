import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F05',
  'Preset ranges',
  'Preset buttons set a whole range and show which one is active.',
  {
    setup: ({ s }) => {
      s.presets = [
        { label: 'Budget', value: [0, 30] },
        { label: 'Mid', value: [30, 70] },
        { label: 'Premium', value: [70, 100] },
      ];
    },
    code: "s.presets = [{ label: 'Budget', value: [0, 30] }, { label: 'Mid', value: [30, 70] }, { label: 'Premium', value: [70, 100] }];",
  },
);
