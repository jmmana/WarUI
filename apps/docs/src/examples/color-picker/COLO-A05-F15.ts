import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F15',
  title: 'Harmony color space selection (HSL vs OKLCH)',
  expected:
    'The same harmony rotates the hue in HSL or in OKLCH, which keeps perceived lightness steadier.',
  controls: [choice('space', 'harmonySpace', 'hsl', ['hsl', 'oklch'])],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.harmonies = ['complementary', 'triadic'];
    e.harmonySpace = v.space as typeof e.harmonySpace;
  },
});
