import { diagnoseAccordionConfig } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F11',
  title: 'Dev-mode misconfiguration warnings gallery',
  expected:
    'A correct configuration logs nothing. Each toggle adds its warning with a stable code to the console mirror.',
  controls: [
    check('duplicate', 'duplicate item ids', false),
    check('noHeader', 'missing header label', false),
    check('badLevel', 'headingLevel out of range', false),
    check('interactive', 'interactive element inside header', false),
    check('allDisabled', 'all items disabled', false),
    check('unknown', 'unknown prop passed', false),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    const items = [
      { value: 'a', header: values.noHeader ? '' : 'Shipping', disabled: Boolean(values.allDisabled), headerHtml: values.interactive ? '<button>x</button>' : undefined },
      { value: values.duplicate ? 'a' : 'b', header: 'Returns', disabled: Boolean(values.allDisabled) },
    ];
    accordion.items = items.map((i) => ({ value: i.value, header: i.header, content: 'Details' }));
    const warnings = diagnoseAccordionConfig({
      items,
      headingLevel: values.badLevel ? 9 : 3,
      props: values.unknown ? ['multple'] : [],
      knownProps: ['multiple'],
    });
    log(warnings.map((w) => `[${w.code}] ${w.message}`).join('\n') || 'no warnings');
  },
});
