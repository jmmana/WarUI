import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F10',
  title: 'Nearest color name approximation',
  expected:
    'While dragging, the readout shows the exact name or close to X; above the threshold no name is shown.',
  controls: [
    numberControl('threshold', 'nameMatchThreshold', 12, 1, 40),
    choice('metric', 'distanceMetric', 'deltaE2000', ['deltaE2000', 'oklab']),
    choice('locale', 'locale', 'fr', ['en', 'fr', 'es', 'de']),
    check('announce', 'announce on change', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 5, s: 90, v: 95 };
    e.locale = String(v.locale);
    e.nearestColorName = true;
    e.nameMatchThreshold = Number(v.threshold);
    e.distanceMetric = v.metric as typeof e.distanceMetric;
    e.announceNearest = Boolean(v.announce);
    e.localizedReadout = ['name'];
  },
});
