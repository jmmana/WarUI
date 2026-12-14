import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F02',
  title: 'RGB and RGBA in legacy and modern syntax',
  expected:
    'Switching syntax rewrites the string without changing the color. Percentages map to 0-255. Legacy mode uses the rgba name when alpha is below one; modern mode always uses rgb with a slash alpha.',
  controls: [
    choice('rgbSyntax', 'rgbSyntax', 'modern', ['legacy', 'modern']),
    choice('rgbChannelUnit', 'rgbChannelUnit', 'number', ['number', 'percent']),
    choice('alphaUnit', 'alphaUnit', 'number', ['number', 'percent']),
    { name: 'text', label: 'Free text', type: 'text', default: '' },
  ],
  setup(e, v, log) {
    e.format = 'rgb';
    e.showAlpha = true;
    e.inputFormat = 'rgb';
    e.rgbSyntax = v.rgbSyntax as typeof e.rgbSyntax;
    e.rgbChannelUnit = v.rgbChannelUnit as typeof e.rgbChannelUnit;
    e.alphaUnit = v.alphaUnit as typeof e.alphaUnit;
    e.value = String(v.text).trim() || 'rgb(58 123 213 / 0.8)';
    bindReadout(e, log);
  },
});
