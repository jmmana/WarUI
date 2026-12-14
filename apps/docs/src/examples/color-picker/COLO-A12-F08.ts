import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F08',
  title: 'Tree-shakable color-space modules',
  expected:
    'Only registered spaces are accepted; pasting another space emits onUnsupportedColorSpace with the raw string and never throws.',
  controls: [
    check('hex', 'hex', true),
    check('hsv', 'hsv', true),
    check('oklch', 'oklch'),
    textControl('paste', 'paste value', 'oklch(0.7 0.1 200)'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.showHexField = true;
    e.colorSpaces = ['hex', 'hsv', 'oklch'].filter((s) => v[s]);
    e.onUnsupportedColorSpace = (d) =>
      log(`unsupported ${String(d.space)}: ${d.raw}`);
    log(`modules: ${(e.colorSpaces ?? []).join(', ')}`);
  },
});
