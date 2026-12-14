import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F08',
  title: 'Alpha channel policy',
  expected:
    'With the never policy a translucent color is emitted opaque and an alphaDiscarded event fires. Always emits eight-digit hex and an explicit alpha; the percent unit writes 50% for 0.5.',
  controls: [
    choice('alphaOutput', 'alphaOutput', 'auto', ['auto', 'always', 'never']),
    choice('alphaUnit', 'alphaUnit', 'number', ['number', 'percent']),
    choice('format', 'format', 'hex', ['hex', 'rgb', 'hsl']),
    {
      name: 'alphaPrecision',
      label: 'alphaPrecision',
      type: 'number',
      default: 3,
      min: 0,
      max: 6,
    },
  ],
  setup(e, v, log) {
    e.showAlpha = true;
    e.format = v.format as typeof e.format;
    e.alphaOutput = v.alphaOutput as typeof e.alphaOutput;
    e.alphaUnit = v.alphaUnit as typeof e.alphaUnit;
    e.alphaPrecision = Number(v.alphaPrecision);
    e.rgbSyntax = 'modern';
    e.hslSyntax = 'modern';
    e.value = { h: 215, s: 76, v: 96, a: 0.5 };
    e.addEventListener('alphaDiscarded', () => log('alphaDiscarded'));
    bindReadout(e, log);
  },
});
