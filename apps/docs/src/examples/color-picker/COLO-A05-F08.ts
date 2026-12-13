import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F08',
  title: 'Contrast-safe region overlay on the 2D area',
  expected:
    'Unsafe areas are hatched and a boundary contour separates passing colors from failing ones. It redraws on hue, background or level changes and never blocks dragging.',
  controls: [
    check('overlay', 'contrastOverlay', true),
    choice('level', 'contrastOverlayLevel', 'AA', [
      'AA',
      'AAA',
      'AA-large',
      'ui-component',
    ]),
    choice('style', 'contrastOverlayStyle', 'hatch', [
      'hatch',
      'dim',
      'contour-only',
    ]),
    choice('resolution', 'contrastOverlayResolution', 'medium', [
      'low',
      'medium',
      'high',
    ]),
  ],
  setup(e, v) {
    e.panels = ['area', 'hue', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.contrastOverlay = Boolean(v.overlay);
    e.contrastOverlayLevel = v.level as typeof e.contrastOverlayLevel;
    e.contrastOverlayStyle = v.style as typeof e.contrastOverlayStyle;
    e.contrastOverlayResolution =
      v.resolution as typeof e.contrastOverlayResolution;
  },
});
