import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F21',
  title: 'Test mode and environment injection',
  expected:
    'Test mode removes animation and exposes a deterministic marker; it is ignored in production.',
  controls: [check('test', 'testMode')],
  setup(e, v, log) {
    e.testMode = Boolean(v.test);
    e.animationDuration = 0;
    void e.updateComplete.then(() =>
      log(`data-test-mode: ${String(e.hasAttribute('data-test-mode'))}`),
    );
  },
});
