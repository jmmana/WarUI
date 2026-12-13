import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F03',
  title: 'Alpha channel field',
  expected:
    'Entering 60 (percent) or 0.6 (decimal) updates the checkerboard swatch preview and the hex field then shows an 8-digit value.',
  controls: [
    check('alpha', 'showAlpha', true),
    choice('format', 'alphaFormat', 'percent', ['percent', 'decimal']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha', 'inputs'];
    e.showAlpha = Boolean(v.alpha);
    e.showChannelFields = true;
    e.showHexField = true;
    e.alphaFormat = v.format as typeof e.alphaFormat;
    e.addEventListener('valueChange', () => log(e.currentValue));
    e.defaultValue = { h: 220, s: 75, v: 80, a: 1 };
  },
});
