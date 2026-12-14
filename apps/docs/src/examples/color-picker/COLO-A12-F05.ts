import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F05',
  title: 'Debounced change emission',
  expected:
    'Dragging produces many input entries and one change entry on release; the debounce flushes on blur, close and destroy.',
  controls: [
    numberControl('ms', 'changeDebounceMs', 150, 0, 1000),
    choice('on', 'commitOn', 'both', ['gesture-end', 'debounce', 'both']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue'];
    e.changeDebounceMs = Number(v.ms);
    e.changeCommitOn = v.on as typeof e.changeCommitOn;
    let inputs = 0;
    let changes = 0;
    e.addEventListener('valueInput', () => {
      inputs += 1;
      log(`input ${inputs} / change ${changes}`);
    });
    e.onChange = (d) => {
      changes += 1;
      log(`input ${inputs} / change ${changes}: ${d.value}`);
    };
    button('flushChange()', () => e.flushChange());
  },
});
