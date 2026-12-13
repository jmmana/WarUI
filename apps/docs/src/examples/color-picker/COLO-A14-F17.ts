import { CHANGELOG, diffApi } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F17',
  title: 'API diff and changelog',
  expected:
    'The diff between versions is computed from metadata; removals in a minor are empty.',
  controls: [check('verbose', 'verbose')],
  setup(e, v, log) {
    if (v.verbose) log('verbose');
    const d = diffApi('0.1.0', '0.2.0');
    log(`added ${d.added.length}, removed ${d.removed.length}`);
    for (const c of CHANGELOG.slice(0, 5)) log(`${c.version} ${c.category}`);
  },
});
