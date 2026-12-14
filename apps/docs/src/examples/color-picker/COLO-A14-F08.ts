import { auditAccessibility } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F08',
  title: 'Built-in accessibility audit',
  expected:
    'The audit reports no violations by default; removing a label produces a coded warning.',
  controls: [check('strip', 'remove a slider label')],
  setup(e, v, log) {
    void e.updateComplete.then(() => {
      if (v.strip)
        e.shadowRoot!.querySelector('[role="slider"]')?.removeAttribute(
          'aria-label',
        );
      const found = auditAccessibility(e);
      log(found.length ? found.map((f) => f.rule).join(', ') : 'no violations');
    });
  },
});
