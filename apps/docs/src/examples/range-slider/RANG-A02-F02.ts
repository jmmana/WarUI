import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F02',
  'Dragging the range as a whole',
  'Drag the filled bar to move both ends and keep the width.',
  {
    attributes: [
      ['label', 'Window'],
      ['value', '30,50'],
      ['drag-range', true],
    ],
  },
);
