import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F01',
  title: 'Default test IDs on every accordion part',
  expected:
    'The side readout lists data-testid values: war-accordion, war-accordion-item-{value}, war-accordion-header-{value}, war-accordion-trigger-{value} and war-accordion-panel-{value}. Turning testIds off removes them.',
  controls: [check('ids', 'testIds on', true)],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.testIds = values.ids ? 'always' : 'never';
    accordion.items = ['shipping', 'returns', 'billing'].map((value) => ({
      value,
      header: value,
      content: `${value} info`,
    }));
    accordion.defaultValue = 'shipping';
    const list = () => {
      void accordion.updateComplete.then(() => {
        const ids = [
          accordion.getAttribute('data-testid'),
          ...accordion
            .getItems()
            .flatMap((item) => [
              item.getAttribute('data-testid'),
              ...[
                ...(item.shadowRoot?.querySelectorAll('[data-testid]') ?? []),
              ].map((n) => n.getAttribute('data-testid')),
            ]),
        ].filter(Boolean);
        log(ids.join('\n') || '(no test ids)');
      });
    };
    accordion.addEventListener('war-expanded-change', list);
    button('Add item', () => {
      accordion.items = [
        ...(accordion.items ?? []),
        {
          value: `extra-${(accordion.items?.length ?? 0) + 1}`,
          header: 'Extra',
          content: 'x',
        },
      ];
      list();
    });
    setTimeout(list, 50);
  },
});
