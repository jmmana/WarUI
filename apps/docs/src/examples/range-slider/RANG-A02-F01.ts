import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F01',
  'Pointer dragging',
  'A thumb follows the mouse, pen or finger while it is dragged.',
  {
    setup: ({ s, log }) => {
      for (const type of ['war-input-start', 'war-input-end'])
        s.addEventListener(type, () => log(type));
    },
    code: "for (const type of ['war-input-start', 'war-input-end']) s.addEventListener(type, () => log(type));",
  },
);
