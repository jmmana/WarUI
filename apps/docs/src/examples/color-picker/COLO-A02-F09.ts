import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F09',
  title: 'CMYK input and output',
  expected:
    'CMYK is profile-free and approximate; the string is flagged as non-CSS. A custom converter pair replaces the built-in math.',
  controls: [
    check('custom', 'Custom converter'),
    check('notice', 'showApproximationNotice', true),
    {
      name: 'template',
      label: 'cmykStringTemplate',
      type: 'text',
      default: '',
    },
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.inputFormat = 'cmyk';
    e.format = 'cmyk';
    e.showApproximationNotice = Boolean(v.notice);
    e.cmykStringTemplate = String(v.template) || undefined;
    e.cmykConverter = v.custom
      ? {
          fromRgb: ([r, g, b]) => [1 - r, 1 - g, 1 - b, 0],
          toRgb: ([c, m, y]) => [1 - c, 1 - m, 1 - y],
        }
      : undefined;
    e.value = { h: 215, s: 76, v: 96 };
    bindReadout(e, log);
  },
});
