import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F01',
  title: 'Theming with CSS custom properties',
  expected:
    'Each control writes one token onto the picker and it updates without a remount; the readout lists the active variables.',
  controls: [
    textControl('radius', 'radius', '8px'),
    textControl('gap', 'gap', '12px'),
    choice('shadow', 'shadow', 'none', ['none', '0 2px 6px #00000033']),
    choice('font', 'font family', 'inherit', ['inherit', 'serif', 'monospace']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.tokens = {
      radius: String(v.radius),
      gap: String(v.gap),
      shadow: String(v.shadow),
      'font-family': String(v.font),
    };
    void e.updateComplete.then(() =>
      log(
        Object.entries(e.tokens ?? {})
          .map(([k, x]) => `--war-cp-${k}: ${x}`)
          .join('; '),
      ),
    );
  },
});
