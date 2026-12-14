import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';
import { warColorPickerTailwindPreset } from '@warlockcode/warui';

export default colorpickerExample({
  id: 'COLO-A10-F19',
  title: 'Tailwind CSS integration',
  expected:
    'Utility classes style the parts through classNames, state variants apply while dragging, and the dark class swaps palettes.',
  controls: [
    check('preset', 'preset on', true),
    check('dark', 'dark class', false),
    check('unstyled', 'unstyled + utilities', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.classNames = {
      root: 'rounded-lg border p-3',
      areaHandle: 'data-[dragging]:ring-2',
    };
    e.unstyled = v.unstyled ? { keepGradients: true } : undefined;
    e.colorScheme = v.dark ? 'dark' : 'light';
    log(
      v.preset
        ? `variants: ${warColorPickerTailwindPreset.plugins.length} plugin`
        : 'preset off',
    );
  },
});
