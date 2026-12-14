import { galleryMatrix } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F09',
  title: 'Visual gallery matrix',
  expected:
    'The matrix enumerates 32 states across sizes and themes for visual regression.',
  controls: [check('verbose', 'verbose')],
  setup(e, v, log) {
    if (v.verbose) log('verbose');
    const m = galleryMatrix();
    log(`${m.length} states`);
    for (const s of m.slice(0, 6)) log(s.id);
  },
});
