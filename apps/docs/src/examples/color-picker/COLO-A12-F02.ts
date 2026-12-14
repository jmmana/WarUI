import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F02',
  title: 'Pure CSS-gradient rendering',
  expected:
    'The css strategy draws with gradients and custom properties only: zero canvas elements and one style write per hue change.',
  controls: [
    numberControl('hue', 'hue', 210, 0, 360),
    check('layers', 'show computed gradient layers', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.renderStrategy = 'css';
    (e as unknown as { setColor(c: object): void }).setColor({
      h: Number(v.hue),
      s: 70,
      v: 60,
      a: 1,
    });
    void e.updateComplete.then(() =>
      log(
        `canvas elements: ${e.shadowRoot?.querySelectorAll('canvas').length ?? 0}, layers: ${e.cssLayerCount}` +
          (v.layers
            ? `, hue=${e.style.getPropertyValue('--war-colorpicker-hue')}`
            : ''),
      ),
    );
  },
});
