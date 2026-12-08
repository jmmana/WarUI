import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F07',
  'Pointer-free alternatives',
  'Buttons and inputs do everything dragging does.',
  {
    attributes: [
      ['label', 'No pointer needed'],
      ['value', '20,80'],
      ['keyboard-alternatives', true],
      ['inputs', true],
    ],
  },
);
