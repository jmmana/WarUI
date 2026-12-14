import { EVENT_MAP, runColorPickerConformance } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F07',
  title: 'Cross-framework API parity explorer',
  expected:
    'One scripted interaction produces the same normalized events for every adapter; the table lists each native event name.',
  controls: [
    check('react', 'React', true),
    check('vue', 'Vue', true),
    check('angular', 'Angular', true),
  ],
  setup(e, v, log) {
    const steps = runColorPickerConformance(e);
    const rows = Object.entries(EVENT_MAP).map(
      ([k, m]) =>
        `${k}: ${[v.react && m.react, v.vue && m.vue, v.angular && m.angular].filter(Boolean).join(' | ')}`,
    );
    log(
      `${steps.map((s) => `${s.step}: [${s.events.join(', ')}]`).join('\n')}\n${rows.join('\n')}`,
    );
  },
});
