import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F02',
  title: 'Basic linear gradient with live preview',
  expected:
    'A linear gradient at 90 degrees with two stops. The preview matches the stop track and the CSS output updates on every change.',
  controls: [
    check('preview', 'showPreview', true),
    choice('size', 'previewSize', 'medium', ['small', 'medium', 'large']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 25, s: 91, v: 100 }, position: 0 },
      { color: { h: 345, s: 100, v: 69 }, position: 100 },
    ];
    e.showPreview = Boolean(v.preview);
    e.previewSize = v.size as typeof e.previewSize;
    for (const name of ['gradientChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
