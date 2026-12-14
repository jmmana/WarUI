import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F16',
  title: 'Live versus commit update mode',
  expected:
    'In live mode every parseable intermediate value updates the swatch and logs valueInput, optionally debounced. Enter or blur logs exactly one valueChange in both modes, and Escape restores the color from before the edit.',
  controls: [
    choice('mode', 'updateMode', 'live', ['commit', 'live']),
    numberControl('debounce', 'debounceMs', 100, 0, 1000),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.showHexField = true;
    e.updateMode = v.mode as typeof e.updateMode;
    e.debounceMs = Number(v.debounce);
    for (const name of ['valueInput', 'valueChange'])
      e.addEventListener(name, () => log(`${name} ${e.currentValue}`));
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
