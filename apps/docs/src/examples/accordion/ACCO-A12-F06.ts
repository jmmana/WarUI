import { getAccordionItem, queryAccordionItem } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F06',
  title: 'Testing-library query helpers',
  expected:
    'Queries resolve the correct element by accessible name. A label that does not exist throws a descriptive error listing the available item names.',
  controls: [
    choice('query', 'Query', 'get', ['get', 'query']),
    { name: 'label', label: 'Item label', type: 'text', default: 'Returns' },
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = ['Shipping', 'Returns', 'Billing'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: header,
    }));
    setTimeout(() => {
      try {
        const item =
          values.query === 'get'
            ? getAccordionItem(accordion, String(values.label))
            : queryAccordionItem(accordion, String(values.label));
        log(
          item
            ? `${String(values.query)}Item -> ${item.value}`
            : 'queryItem -> null',
        );
      } catch (error) {
        log(String((error as Error).message));
      }
    }, 80);
  },
});
