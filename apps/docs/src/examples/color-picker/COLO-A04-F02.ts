import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F02',
  title: "Keyboard grid navigation",
  expected:
    "Tab enters the grid on the selected swatch. Arrow keys move by one or by a row, Home and End go to the row start or end, Ctrl+Home and Ctrl+End to the first or last swatch. A single swatch is always in the tab order, and focusSwatch moves focus from code.",
  controls: [choice('wrap', 'keyboardWrap', 'none', ['none', 'row', 'all']), numberControl('cols', 'swatchColumns', 3, 1, 8)],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#264653', '#8ab17d', '#7b2cbf', '#ffffff'];
    e.keyboardWrap = v.wrap as typeof e.keyboardWrap;
    e.swatchColumns = Number(v.cols);
    e.addEventListener('focusedSwatchChange', (event) => log(`focus ${JSON.stringify((event as CustomEvent).detail)}`));
    button('focusSwatch(4)', () => e.focusSwatch(4));
  },
});
