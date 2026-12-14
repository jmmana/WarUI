import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F14',
  title: 'Copy the whole value in a chosen format',
  expected:
    'The copy button puts exactly the formatted string on the clipboard and logs copy with the format and the text. Without the clipboard API the hex field is selected so the text can be copied by hand.',
  controls: [
    check('button', 'showCopyButton', true),
    textControl('format', 'copyFormat', 'hex'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showHexField = true;
    e.showCopyButton = Boolean(v.button);
    e.copyFormat = String(v.format) as typeof e.copyFormat;
    e.copyFormats = ['hex', 'rgb', 'hsl', 'oklch'];
    for (const name of ['copy', 'copyFallback'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
