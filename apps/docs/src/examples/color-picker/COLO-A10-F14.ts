import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F14',
  title: 'Forced colors and high-contrast support',
  expected:
    'In forced colors the outlines use system colors while gradients stay visible; the high preset thickens borders and rings in normal mode.',
  controls: [
    check('forced', 'emulate forced colors', false),
    choice('preset', 'contrastPreset', 'default', ['default', 'high']),
    choice('scheme', 'colorScheme', 'light', ['light', 'dark']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.forcedColorsEmulate = Boolean(v.forced);
    e.contrastPreset = v.preset as typeof e.contrastPreset;
    e.colorScheme = v.scheme as typeof e.colorScheme;
    void e.updateComplete.then(() =>
      log(
        `outline ${e.style.getPropertyValue('--war-cp-outline-width') || 'default'}`,
      ),
    );
  },
});
