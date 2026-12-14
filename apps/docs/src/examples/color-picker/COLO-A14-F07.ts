import { verifyAll } from '@warlockcode/warui';
import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F07',
  title: 'Keyboard and focus order documentation check',
  expected:
    'Tab order follows the panel order; every row passes at the configured steps.',
  controls: [numberControl('large', 'largeStep', 10)],
  setup(e, v, log) {
    e.largeStep = Number(v.large);
    const failed = verifyAll(e as never).filter((r) => !r.ok);
    log(failed.length ? failed.map((r) => r.id).join(', ') : 'all rows pass');
  },
});
