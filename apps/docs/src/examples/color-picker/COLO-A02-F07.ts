import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F07',
  title: 'Format switcher',
  expected:
    'Only listed formats appear. Switching emits formatChange with the previous and next format and never changes the color. The cycle variant wraps from the last format to the first.',
  controls: [
    choice('variant', 'formatSwitcherVariant', 'select', [
      'select',
      'cycle',
      'tabs',
    ]),
    check('onlyThree', 'formats: hex, rgb, hsl', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showFormatSwitcher = true;
    e.formatSwitcherVariant = v.variant as typeof e.formatSwitcherVariant;
    e.formats = v.onlyThree
      ? ['hex', 'rgb', 'hsl']
      : ['hex', 'rgb', 'hsl', 'hsv', 'hwb'];
    e.addEventListener('formatChange', (event) => {
      const d = (event as CustomEvent<{ previous: string; next: string }>)
        .detail;
      log(`${d.previous} -> ${d.next}`);
    });
  },
});
