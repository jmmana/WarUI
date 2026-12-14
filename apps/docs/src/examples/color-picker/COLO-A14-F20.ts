import { getApiMetadata } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F20',
  title: 'Free license and capability matrix',
  expected:
    'Every property reports its stability; nothing is gated by a license.',
  controls: [check('verbose', 'verbose')],
  setup(e, v, log) {
    if (v.verbose) log('verbose');
    const api = getApiMetadata(e);
    const counts: Record<string, number> = {};
    for (const r of api) counts[r.stability] = (counts[r.stability] ?? 0) + 1;
    log(JSON.stringify(counts));
  },
});
