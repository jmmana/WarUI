import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F18',
  title: 'Out-of-gamut clipping indicators',
  expected:
    'Entering a color outside sRGB shows a warning and its distance. gamutChange fires only when the state changes, and in-gamut colors show distance 0.',
  controls: [
    choice('metric', 'gamutDistanceMetric', 'deltaEOK', [
      'deltaEOK',
      'deltaE2000',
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
    e.showGamutWarning = true;
    e.gamutDistanceMetric = v.metric as typeof e.gamutDistanceMetric;
    e.addEventListener('gamutChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    e.value = String(v.text).trim();
  },
});
