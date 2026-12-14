import { colorPickerLifecycleCounters } from '@warlockcode/warui';
import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F20',
  title: 'Leak-free lifecycle under mass mount/unmount',
  expected:
    'Destroying instances releases listeners, observers, timers and portaled nodes; counters return to the baseline after the cycles.',
  controls: [
    numberControl('count', 'instances per cycle', 100, 1, 1000),
    numberControl('cycles', 'cycles', 3, 1, 100),
    choice('mode', 'mode', 'inline', ['inline', 'popover-open']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area'];
    button('Run', () => {
      for (let c = 0; c < Number(v.cycles); c += 1) {
        const made = Array.from({ length: Number(v.count) }, () => {
          const picker = e.ownerDocument.createElement(
            'war-color-picker',
          ) as typeof e;
          picker.displayMode = v.mode === 'inline' ? 'inline' : 'popover';
          e.after(picker);
          if (v.mode !== 'inline') picker.show();
          return picker;
        });
        for (const picker of made) picker.destroy();
      }
      log(
        `timers: ${colorPickerLifecycleCounters.resources.timers}, mounted panels: ${colorPickerLifecycleCounters.panels.mounted}`,
      );
    });
  },
});
