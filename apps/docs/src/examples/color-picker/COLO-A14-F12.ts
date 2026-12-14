import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F12',
  title: 'Coded development warnings',
  expected:
    'Warnings carry a stable code, can be silenced, and are routed to onWarning.',
  controls: [choice('mode', 'warningMode', 'once', ['on', 'once', 'off'])],
  setup(e, v, log) {
    e.warningMode = v.mode as 'on';
    e.onWarning = (d) => log(`${d.code} ${d.message}`);
    e.panels = ['area', 'area'];
  },
});
