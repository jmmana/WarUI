import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F12',
  title: 'Tolerant parsing of any supported format in the main field',
  expected:
    'Paste hex, a functional notation, bare numbers (read as RGB) or a 0x value. The field accepts it and logs parse with the detected format. currentColor and var() are rejected as unsupported, and input is cut off at 256 characters.',
  controls: [
    check('tolerant', 'tolerantParsing', true),
    check('hexOnly', 'acceptFormats: hex only'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showHexField = true;
    e.tolerantParsing = Boolean(v.tolerant);
    e.acceptFormats = v.hexOnly ? ['hex'] : undefined;
    for (const name of ['parse', 'invalidInput'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
