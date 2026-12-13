import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F01',
  title: "Preset swatch grid",
  expected:
    "Each entry renders one swatch in order. Clicking a swatch sets the value once and logs swatchSelect with the color, the index and source preset. The swatch equal to the current value is marked selected whatever its format.",
  controls: [numberControl('cols', 'swatchColumns', 4, 1, 12)],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#264653', '#8ab17d', '#7b2cbf', '#ffffff'];
    e.swatchColumns = Number(v.cols);
    for (const name of ['swatchSelect', 'valueChange'])
      e.addEventListener(name, (event) => log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? e.currentValue)}`));
  },
});
