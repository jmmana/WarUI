import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F16',
  title: 'Color transition hints',
  expected:
    'A diamond between each stop pair skews the blend. The hint is omitted from the output when it sits at the exact midpoint.',
  controls: [check('hints', 'showHints', true)],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 0, s: 0, v: 0 }, position: 0 },
      { color: { h: 0, s: 0, v: 100 }, position: 100 },
    ];
    e.showHints = Boolean(v.hints);
    for (const name of ['hintChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Reset hints', () => e.setHint(0, undefined));
  },
});
