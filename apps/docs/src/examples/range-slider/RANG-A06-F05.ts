import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F05',
  'Zoom and brush on a timeline',
  'Zoom the timeline to the selected window and back.',
  {
    attributes: [
      ['label', 'Timeline'],
      ['type', 'date'],
      ['axis', 'date'],
      ['brush', true],
      ['min', '2026-01-01'],
      ['max', '2026-12-31'],
      ['value', '2026-03-01,2026-04-30'],
    ],
    setup: ({ s, button }) => {
      button('zoomTo February–May', () => s.zoomTo('2026-02-01', '2026-05-31'));
    },
    code: "button('zoomTo February–May', () => s.zoomTo('2026-02-01', '2026-05-31'));",
  },
);
