import { COLOR_PICKER_DEPRECATIONS } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F16',
  title: 'Versioned API with a deprecation policy',
  expected:
    'Deprecated names keep working, warn with WCP-W011 and point at the replacement.',
  controls: [check('verbose', 'verbose')],
  setup(e, v, log) {
    if (v.verbose) log('verbose');
    e.onWarning = (d) => log(`${d.code} ${d.message}`);
    e.usePointerCapture = false;
    log(`capturePointer is ${String(e.capturePointer)}`);
    log(
      `deprecated: ${COLOR_PICKER_DEPRECATIONS.map((d) => d.name).join(', ')}`,
    );
  },
});
