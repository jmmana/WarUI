import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F03',
  'Focus management',
  'Focus lands on a thumb and stays with it after it swaps.',
  {
    attributes: [
      ['label', 'Focus'],
      ['value', '40,60'],
      ['crossing', 'swap'],
    ],
    setup: ({ s, log, button }) => {
      s.addEventListener('war-focus-change', (event) =>
        log(
          `focus on thumb ${(event as CustomEvent<{ index: number }>).detail.index + 1}`,
        ),
      );
      button('focus()', () => s.focus());
      button('focusThumb(1)', () => s.focusThumb(1));
    },
    code: "s.addEventListener('war-focus-change', (event) => log(`focus on thumb ${(event as CustomEvent<{ index: number }>).detail.index + 1}`));\nbutton('focus()', () => s.focus());\nbutton('focusThumb(1)', () => s.focusThumb(1));",
  },
);
