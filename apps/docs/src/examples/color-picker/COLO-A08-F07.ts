import {
  bindAria,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F07',
  title: 'Localised and custom color naming',
  expected:
    'Switching locale updates labels and value text without remounting. A custom colorNamer replaces the built-in name and falls back when it throws or returns nothing.',
  controls: [
    choice('locale', 'locale', 'en', ['en', 'de', 'fr', 'ja', 'ar']),
    check('namer', 'use colorNamer', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.defaultValue = { h: 210, s: 70, v: 80, a: 0.75 };
    e.locale = String(v.locale);
    e.colorNameMode = 'descriptive';
    e.colorNamer = v.namer
      ? (color) => `token-${Math.round(color.h / 30)}`
      : undefined;
    bindAria(e, log, 'alpha', (picker) => `name ${picker.getColorName()}`);
  },
});
