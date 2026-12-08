import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F12',
  'Programmatic control',
  'setRange, stepBy and focusThumb drive the slider from code; events are marked programmatic.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-change', (event) =>
        log(
          `programmatic: ${(event as CustomEvent<{ programmatic: boolean }>).detail.programmatic}`,
        ),
      );
      button('setRange(35, 65)', () => s.setRange(35, 65));
      button('stepBy(0, 5)', () => s.stepBy(0, 5));
      button('focusThumb(1)', () => s.focusThumb(1));
      button('setRange("oops", 90)', () => s.setRange('oops', 90));
    },
    code: "s.addEventListener('war-change', (event) => log(`programmatic: ${(event as CustomEvent<{ programmatic: boolean }>).detail.programmatic}`));\nbutton('setRange(35, 65)', () => s.setRange(35, 65));\nbutton('stepBy(0, 5)', () => s.stepBy(0, 5));\nbutton('focusThumb(1)', () => s.focusThumb(1));\nbutton('setRange(\"oops\", 90)', () => s.setRange('oops', 90));",
  },
);
