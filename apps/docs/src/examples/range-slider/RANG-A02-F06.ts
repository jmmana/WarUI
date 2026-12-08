import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F06',
  'Fine control with modifier keys',
  'Alt+arrow moves by the fine step and Shift+arrow by the coarse step.',
  {
    attributes: [
      ['label', 'Fine'],
      ['value', '20,80'],
      ['fine-step', '0.1'],
      ['coarse-step', '10'],
    ],
    setup: ({ s, button }) => {
      button('Focus', () => s.focusThumb(0));
    },
    code: "button('Focus', () => s.focusThumb(0));",
  },
);
