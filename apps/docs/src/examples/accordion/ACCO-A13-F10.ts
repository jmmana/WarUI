import { analyzeAccordionControl } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F10',
  title: 'Controlled vs uncontrolled guidance',
  expected:
    'A controlled accordion without a change handler stays read-only. An uncontrolled one updates itself. Misuse is listed as guidance.',
  controls: [
    check('handler', 'change handler on controlled', true),
    check('both', 'set both value and defaultValue', false),
    check('switch', 'switch from undefined to defined value', false),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = ['Shipping', 'Returns'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    accordion.value = 'shipping';
    if (values.both) accordion.defaultValue = 'returns';
    accordion.on('value-change', (event) => {
      if (values.handler) accordion.value = event.detail.value as string;
    });
    const analysis = analyzeAccordionControl({
      value: accordion.value,
      defaultValue: accordion.defaultValue,
      hasChangeHandler: Boolean(values.handler),
      previouslyControlled: values.switch ? false : undefined,
    });
    log([analysis.mode, ...analysis.warnings].join('\n'));
  },
});
