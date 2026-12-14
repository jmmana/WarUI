import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F07',
  title: 'Alpha-aware contrast with compositing',
  expected:
    'A translucent color is composited over the backdrop before the ratio is computed. Ignore mode uses the opaque color instead.',
  controls: [
    choice('mode', 'contrastAlphaMode', 'composite', ['ignore', 'composite']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.showContrast = true;
    e.showAlpha = true;
    e.contrastAlphaMode = v.mode as typeof e.contrastAlphaMode;
    e.contrastBackdrop = { h: 0, s: 0, v: 100 };
    e.defaultValue = { h: 215, s: 70, v: 30, a: 0.5 };
    for (const name of ['contrastChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
