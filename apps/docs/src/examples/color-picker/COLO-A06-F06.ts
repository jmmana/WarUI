import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F06',
  title: 'Per-stop color editing',
  expected:
    'Selecting a stop binds the color area, hue and alpha controls to it. Edits change only the selected stop and the preview.',
  controls: [check('alpha', 'showAlpha', true)],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'alpha', 'gradient'];
    e.showAlpha = Boolean(v.alpha);
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 195, s: 100, v: 100 }, position: 0 },
      { color: { h: 265, s: 80, v: 100 }, position: 50 },
      { color: { h: 28, s: 90, v: 100 }, position: 100 },
    ];
    for (const name of ['stopSelect', 'stopColorChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    for (const i of [0, 1, 2])
      button(`Select stop ${i + 1}`, () => e.selectStop(i));
  },
});
