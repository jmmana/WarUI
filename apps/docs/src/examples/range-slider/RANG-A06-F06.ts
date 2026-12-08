import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F06',
  'Events and imperative API',
  'Events log in order while methods drive the element.',
  {
    setup: ({ s, log, button }) => {
      for (const type of [
        'war-input',
        'war-focus-change',
        'war-before-change',
        'war-announce',
      ])
        s.addEventListener(type, () => log(type));
      button('focus()', () => s.focus());
      button('setThumb(0, 33)', () => s.setThumb(0, 33));
    },
    code: "for (const type of ['war-input', 'war-focus-change', 'war-before-change', 'war-announce']) s.addEventListener(type, () => log(type));\nbutton('focus()', () => s.focus());\nbutton('setThumb(0, 33)', () => s.setThumb(0, 33));",
  },
);
