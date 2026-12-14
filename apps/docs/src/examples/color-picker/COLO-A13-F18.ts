import { exportColorTokens, loadTokens } from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F18',
  title: 'Token and CSS custom property export',
  expected:
    'Output updates live; the prefix is sanitized to a valid identifier and every format is syntactically valid.',
  controls: [
    choice('format', 'format', 'css', ['css', 'dtcg', 'json', 'scss']),
    textControl('prefix', 'variable prefix', 'My Brand'),
    choice('space', 'color space', 'hex', ['hex', 'hsl', 'oklch']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area'];
    const { swatches } = loadTokens({
      brand: {
        primary: { $type: 'color', $value: '#3366ff' },
        accent: { $type: 'color', $value: '#ff8800' },
      },
    });
    const text = exportColorTokens(swatches, v.format as 'css', {
      prefix: String(v.prefix),
      space: v.space as 'hex',
    });
    log(text);
    button('Copy', () => void navigator.clipboard?.writeText(text));
  },
});
