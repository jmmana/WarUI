import { verifyAll } from '@warlockcode/warui';
import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F04',
  title: 'Keyboard map verified against behaviour',
  expected:
    'Every documented key row is executed against the live picker and reports expected and actual values.',
  controls: [numberControl('step', 'keyboardStep', 1)],
  setup(e, v, log) {
    e.keyboardStep = Number(v.step);
    for (const r of verifyAll(e as never))
      log(
        `${r.id} ${r.step}: ${r.ok ? 'ok' : `expected ${r.expected} got ${r.actual}`}`,
      );
  },
});
