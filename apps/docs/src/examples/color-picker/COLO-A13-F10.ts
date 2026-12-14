import {
  colorContrastRatio,
  meetsContrast,
  suggestAccessible,
} from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F10',
  title: 'Contrast calculations and accessible pairing',
  expected:
    'The badge follows both colors live; adjust-to-pass nudges brightness only and keeps the hue.',
  controls: [
    textControl('fg', 'foreground', '#8899aa'),
    textControl('bg', 'background', '#ffffff'),
    choice('level', 'level', 'AA', ['AA', 'AAA']),
    choice('size', 'text size', 'normal', ['normal', 'large']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area'];
    const level = v.level as 'AA' | 'AAA';
    const size = v.size as 'normal' | 'large';
    const ratio = colorContrastRatio(String(v.fg), String(v.bg));
    log(
      `${ratio.toFixed(2)}:1 ${meetsContrast(ratio, level, size) ? 'pass' : 'fail'}`,
    );
    button('Adjust to pass', () => {
      const s = suggestAccessible(String(v.fg), String(v.bg), { level, size });
      log(`${s.ratio.toFixed(2)}:1 with h ${Math.round(s.color.h)}`);
    });
  },
});
