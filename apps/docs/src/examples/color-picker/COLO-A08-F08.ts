import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F08',
  title: 'Visible focus rings that stay visible on any color',
  expected:
    'The dual ring pairs an inner and an outer ring so one of them contrasts with any color. Thumbs show focus too. Mouse clicks do not show the ring.',
  controls: [
    choice('style', 'focusRingStyle', 'dual', ['dual', 'theme']),
    check('force', 'forceFocusRing', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 40, s: 80, v: 90 };
    e.focusRingStyle = v.style as typeof e.focusRingStyle;
    e.forceFocusRing = Boolean(v.force);
    log(
      'Tokens: --war-focus-ring-inner, --war-focus-ring-outer, --war-focus-ring-width',
    );
  },
});
