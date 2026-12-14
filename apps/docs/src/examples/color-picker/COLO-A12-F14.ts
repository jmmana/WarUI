import { WarColorPickerHost } from '@warlockcode/warui';
import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F14',
  title: 'Shared singleton popover for many instances',
  expected:
    'Any number of triggers share one panel; rebinding flushes the previous change and removing the active trigger closes it.',
  controls: [numberControl('count', 'triggers', 50, 1, 2000)],
  setup(e, v, log) {
    e.panels = ['area'];
    const host = new WarColorPickerHost(e.ownerDocument);
    const grid = e.ownerDocument.createElement('div');
    for (let i = 0; i < Number(v.count); i += 1) {
      const trigger = e.ownerDocument.createElement('button');
      trigger.textContent = String(i);
      trigger.addEventListener('click', () =>
        host.open(trigger, `hsl(${(i * 7) % 360}, 60%, 50%)`, {
          onValueChange: (value) => log(`trigger ${i}: ${value}`),
        }),
      );
      grid.append(trigger);
    }
    e.after(grid);
    host.onRebind = () => log(`panels: ${WarColorPickerHost.panelInstances}`);
  },
});
