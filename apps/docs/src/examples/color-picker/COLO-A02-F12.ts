import type { WarColorPicker } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F12',
  title: 'CSS Color Level 4 syntax parser',
  expected:
    'WarColorPicker.parse reads rgb, hsl, hwb, lab, lch, oklab, oklch and color() in eight predefined spaces. none is kept as a missing component and errors report message, index and input.',
  controls: [
    choice('acceptedSyntax', 'acceptedSyntax', 'css4', [
      'css4',
      'css3',
      'loose',
    ]),
    {
      name: 'text',
      label: 'Color string',
      type: 'text',
      default: 'color(display-p3 0.2 0.4 0.6 / 0.9)',
    },
  ],
  setup(e, v, log) {
    e.acceptedSyntax = v.acceptedSyntax as typeof e.acceptedSyntax;
    e.onParseError = (error) =>
      log(`error: ${error.message} at ${error.index}`);
    const picker = customElements.get(
      'war-color-picker',
    ) as typeof WarColorPicker;
    const result = picker.parse(String(v.text), {
      acceptedSyntax: e.acceptedSyntax,
    });
    if (result) {
      e.value = result.color;
      log(JSON.stringify(result.meta));
    } else log('invalid');
  },
});
