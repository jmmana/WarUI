import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F02',
  title: 'Custom test ID prefix and per-item overrides',
  expected:
    'Changing the prefix renames every part ID in that accordion only. A per-item override replaces the {value} segment for that item. The collision warning clears once prefixes are unique.',
  controls: [
    { name: 'prefix', label: 'testIdPrefix', type: 'text', default: 'faq' },
    check('override', "Override first item's testId", true),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.testIds = 'always';
    accordion.testIdPrefix = String(values.prefix) || 'war-accordion';
    accordion.items = ['shipping', 'returns'].map((value) => ({
      value,
      header: value,
      content: value,
    }));
    void accordion.updateComplete.then(() => {
      const first = accordion.getItems()[0];
      if (first && values.override) first.testId = 'first';
      void first?.updateComplete.then(() => {
        log(
          accordion
            .getItems()
            .flatMap((item) =>
              [
                ...(item.shadowRoot?.querySelectorAll('[data-testid]') ?? []),
              ].map((n) => n.getAttribute('data-testid')),
            )
            .join('\n'),
        );
      });
    });
  },
});
