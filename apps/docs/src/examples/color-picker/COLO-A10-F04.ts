import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  createColorPickerTheme,
  registerColorPickerTheme,
} from '@warlockcode/warui';

export default colorpickerExample({
  id: 'COLO-A10-F04',
  title: 'Design-token mapping',
  expected:
    'Editing the token JSON re-themes the picker live; the CSS equivalent is shown in the readout.',
  controls: [
    textControl(
      'tokens',
      'token JSON',
      '{"radius":"6px","gap":"10px","accent":"#336699"}',
    ),
    check('theme', 'register as named theme', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    try {
      const tokens = JSON.parse(String(v.tokens)) as Record<string, string>;
      if (v.theme) {
        registerColorPickerTheme('docs-brand', tokens);
        e.theme = 'docs-brand';
      } else e.tokens = tokens;
      log(createColorPickerTheme('docs-brand', tokens).css);
    } catch {
      log('invalid token JSON');
    }
  },
});
