import {
  expandItem,
  collapseItem,
  toHaveExpandedItems,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F07',
  title: 'Interaction helpers and custom matchers',
  expected:
    'Each step dispatches real events, visible in the log. Matchers report clear diffs such as "expected [Returns] but got [Returns, Billing]".',
  controls: [
    choice('via', 'via', 'pointer', ['pointer', 'keyboard', 'touch']),
    choice('type', 'expand-mode', 'multiple', ['single', 'multiple']),
  ],
  attributes: (values) => [['expand-mode', String(values.type)]],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = ['Shipping', 'Returns', 'Billing'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: header,
    }));
    const via = values.via as 'pointer' | 'keyboard' | 'touch';
    const lines: string[] = [];
    accordion.addEventListener('war-item-toggle', (event) =>
      lines.push(`event: ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    const step = async (run: () => Promise<void>, label: string) => {
      await run();
      lines.push(label);
      log(lines.slice(-8).join('\n'));
    };
    button(
      'expandItem Returns',
      () =>
        void step(
          () => expandItem(accordion, 'Returns', { via }),
          'expandItem(Returns)',
        ),
    );
    button(
      'expandItem Billing',
      () =>
        void step(
          () => expandItem(accordion, 'Billing', { via }),
          'expandItem(Billing)',
        ),
    );
    button(
      'collapseItem Returns',
      () =>
        void step(
          () => collapseItem(accordion, 'Returns', { via }),
          'collapseItem(Returns)',
        ),
    );
    button('Assert only Returns', () =>
      log(toHaveExpandedItems(accordion, ['Returns']).message()),
    );
  },
});
