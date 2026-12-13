import { colorpickerExample } from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F15',
  title: 'Lossless internal model',
  expected:
    'Switching the display format any number of times never changes the stored coordinates. getColor returns full-precision values and only output text is rounded.',
  controls: [
    {
      name: 'switches',
      label: 'Format switches',
      type: 'number',
      default: 50,
      min: 1,
      max: 500,
    },
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs'];
    e.value = { h: 213.37, s: 61.2, v: 88.8 };
    const before = JSON.stringify(e.getColor());
    const formats = [
      'hex',
      'rgb',
      'hsl',
      'hsv',
      'hwb',
      'lab',
      'oklch',
    ] as const;
    for (let i = 0; i < Number(v.switches); i++)
      e.inputFormat = formats[i % formats.length]!;
    log(
      `${JSON.stringify(e.getColor())} unchanged: ${String(JSON.stringify(e.getColor()) === before)} space: ${e.internalSpace}`,
    );
  },
});
