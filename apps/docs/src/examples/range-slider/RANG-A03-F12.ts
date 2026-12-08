import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F12',
  'Annotations and disabled zones',
  'Blocked zones are hatched and a thumb cannot rest inside them.',
  {
    attributes: [
      ['label', 'Hours'],
      ['value', '10,90'],
    ],
    setup: ({ s }) => {
      s.blockedZones = [{ from: 40, to: 60, label: 'Unavailable' }];
    },
    code: "s.blockedZones = [{ from: 40, to: 60, label: 'Unavailable' }];",
  },
);
