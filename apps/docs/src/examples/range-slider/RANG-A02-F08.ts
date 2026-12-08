import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F08',
  'Magnetic snap to marks',
  'A dragged thumb sticks to a mark inside the magnet radius.',
  {
    attributes: [
      ['label', 'Magnet'],
      ['value', '20,80'],
      ['magnet', true],
      ['magnet-radius', '6'],
      ['ticks', '25'],
    ],
    setup: ({ s }) => {
      s.marks = [25, 50, 75];
      s.markers = [{ value: 25 }, { value: 50 }, { value: 75 }];
    },
    code: 's.marks = [25, 50, 75];\ns.markers = [{ value: 25 }, { value: 50 }, { value: 75 }];',
  },
);
