import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F13',
  title: 'Forced-colors (Windows High Contrast) mode support',
  expected:
    'Under forced colors the chrome follows the system palette, surfaces keep their true colors inside a visible border, and thumbs and focus use outlines, not shadows.',
  controls: [
    check('emulate', 'forcedColorsEmulate', true),
    choice('strategy', 'forcedColorsStrategy', 'auto', [
      'auto',
      'preserve-swatches',
    ]),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 280, s: 70, v: 80 };
    e.forcedColorsEmulate = Boolean(v.emulate);
    e.forcedColorsStrategy = v.strategy as typeof e.forcedColorsStrategy;
    log(`data-forced-colors=${e.getAttribute('data-forced-colors') ?? 'off'}`);
  },
});
