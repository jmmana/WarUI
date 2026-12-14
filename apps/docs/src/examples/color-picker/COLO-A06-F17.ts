import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F17',
  title: 'Gradient interpolation color space',
  expected:
    'Choosing a space adds an in clause to the output. Hue methods apply only to polar spaces. The fallback adds a declaration with precomputed stops.',
  controls: [
    choice('space', 'interpolationSpace', 'oklch', [
      'srgb',
      'srgb-linear',
      'oklab',
      'oklch',
      'lab',
      'lch',
      'hsl',
    ]),
    choice('hue', 'hueInterpolation', 'shorter', [
      'shorter',
      'longer',
      'increasing',
      'decreasing',
    ]),
    check('fallback', 'interpolationFallback', false),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.showInterpolation = true;
    e.stops = [
      { color: { h: 240, s: 100, v: 100 }, position: 0 },
      { color: { h: 60, s: 100, v: 100 }, position: 100 },
    ];
    e.interpolationSpace = v.space as string;
    e.hueInterpolation = v.hue as string;
    e.interpolationFallback = Boolean(v.fallback);
  },
});
