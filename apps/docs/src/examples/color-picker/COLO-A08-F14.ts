import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F14',
  title: 'High-contrast theme and prefers-contrast support',
  expected:
    'High mode widens borders to 2px and uses full-strength text. auto follows prefers-contrast live. prefers-contrast: less is treated as standard.',
  controls: [choice('mode', 'contrast', 'high', ['auto', 'standard', 'high'])],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 150, s: 60, v: 70 };
    e.contrast = v.mode as typeof e.contrast;
    e.onContrastModeChange = (d) => log(`mode ${d.mode} from ${d.source}`);
    log(`mode ${e.getAttribute('data-contrast') ?? 'pending'}`);
  },
});
