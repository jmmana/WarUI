import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F15',
  title: 'Bidi isolation of color values',
  expected:
    'With isolation on, values read in LTR order inside the RTL layout; off shows the reordered punctuation.',
  controls: [
    check('isolate', 'isolateValues', true),
    choice('direction', 'valueDirection', 'ltr', ['ltr', 'auto']),
    choice('format', 'format', 'rgb', ['hex', 'rgb', 'hsl', 'oklch']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.locale = 'ar';
    e.setAttribute('dir', 'rtl');
    e.isolateValues = Boolean(v.isolate);
    e.valueDirection = v.direction as typeof e.valueDirection;
    e.readoutFormat = String(v.format);
    e.localizedReadout = ['value', 'rgb'];
  },
});
