import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F02',
  'Keyboard map',
  'Every key is listed and logs the action it ran.',
  {
    attributes: [
      ['label', 'Keys'],
      ['value', '20,80'],
      ['show-keymap', true],
    ],
    setup: ({ s, log, button }) => {
      s.addEventListener('war-keymap', (event) =>
        log((event as CustomEvent).detail),
      );
      button('Focus', () => s.focusThumb(0));
    },
    code: "s.addEventListener('war-keymap', (event) => log((event as CustomEvent).detail));\nbutton('Focus', () => s.focusThumb(0));",
  },
);
