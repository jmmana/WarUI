import { callAccordionMethod, type WarAccordionPlaygroundMethod } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

const methods: WarAccordionPlaygroundMethod[] = ['expand', 'collapse', 'toggle', 'expandAll', 'collapseAll', 'focusItem', 'getExpanded'];

export default accordionExample({
  id: 'ACCO-A13-F08',
  title: 'Typed imperative methods playground',
  expected:
    'Each button calls the method on the live accordion and shows the call snippet and its return value.',
  controls: [
    choice('item', 'item', 'shipping', ['shipping', 'returns', 'warranty', 'payments', 'privacy']),
    check('multiple', 'multiple', true),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.expandMode = values.multiple ? 'multiple' : 'single';
    accordion.items = ['Shipping', 'Returns', 'Warranty', 'Payments', 'Privacy'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    for (const method of methods)
      button(method, () => {
        const call = callAccordionMethod(accordion, method, String(values.item));
        log(`${call.snippet}\n=> ${JSON.stringify(call.returned)}`);
      });
  },
});
