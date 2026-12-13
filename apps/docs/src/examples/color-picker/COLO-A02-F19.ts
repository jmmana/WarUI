import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F19',
  title: 'Gamut mapping strategies',
  expected:
    'Clip cuts channels; css4-chroma lowers Oklch chroma until the color fits, keeping hue and lightness. A custom mapper result is validated.',
  controls: [
    choice('gamutMap', 'gamutMap', 'css4-chroma', [
      'clip',
      'css4-chroma',
      'custom',
      'none',
    ]),
    {
      name: 'text',
      label: 'Color',
      type: 'text',
      default: 'oklch(70% 0.4 200)',
    },
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs'];
    e.inputFormat = 'oklch';
    e.gamutMap = v.gamutMap as typeof e.gamutMap;
    e.customGamutMapper = (rgb) => rgb.map((n) => Math.min(1, Math.max(0, n)));
    e.onError = (error) => log(String(error));
    e.value = String(v.text).trim();
    bindReadout(e, log);
  },
});
