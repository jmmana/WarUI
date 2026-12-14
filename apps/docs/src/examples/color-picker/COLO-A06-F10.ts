import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F10',
  title: 'Radial gradient shape, size and center',
  expected:
    'Shape and size map to radial-gradient syntax. The crosshair on the preview moves the center and the X and Y inputs follow.',
  controls: [
    choice('shape', 'radialShape', 'ellipse', ['circle', 'ellipse']),
    choice('minimal', 'outputMinimal', 'false', ['false', 'true']),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 195, s: 100, v: 100 }, position: 0 },
      { color: { h: 265, s: 80, v: 100 }, position: 50 },
      { color: { h: 28, s: 90, v: 100 }, position: 100 },
    ];
    e.gradientType = 'radial';
    e.radialShape = v.shape as typeof e.radialShape;
    e.outputMinimal = v.minimal === 'true';
    for (const name of ['centerChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
