import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F05',
  title: 'Stable test ids on every part',
  expected:
    'Each part carries a prefixed data-testid; stripping removes them all.',
  controls: [
    textControl('prefix', 'prefix', 'brand'),
    check('strip', 'strip ids'),
  ],
  setup(e, v, log) {
    e.testIdPrefix = String(v.prefix);
    e.stripTestIds = Boolean(v.strip);
    void e.updateComplete.then(() =>
      log(
        [...e.shadowRoot!.querySelectorAll('[data-testid]')]
          .map((n) => n.getAttribute('data-testid'))
          .join(', ') || 'none',
      ),
    );
  },
});
