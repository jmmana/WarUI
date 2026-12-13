import { diffAccordionAria, snapshotAccordionAria } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F07',
  title: 'Cross-framework parity explorer',
  expected:
    'The same configuration renders through the data API and through markup. With sync enabled, clicking an item in one replays it in the other, and the ARIA diff shows zero differences.',
  controls: [
    choice('type', 'expand-mode', 'multiple', ['single', 'multiple']),
    check('sync', 'Sync interactions', true),
  ],
  attributes: (values) => [['expand-mode', String(values.type)]],
  markup: () =>
    ['A', 'B', 'C']
      .map(
        (n) =>
          `<war-accordion-item value="${n}" header="${n}"${n === 'B' ? ' default-open' : ''}><p slot="panel">${n}</p></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log) {
    const twin = accordion.ownerDocument.createElement('war-accordion-list');
    twin.expandMode = values.type === 'single' ? 'single' : 'multiple';
    twin.items = ['A', 'B', 'C'].map((n) => ({
      value: n,
      header: n,
      content: n,
    }));
    twin.defaultExpanded = ['B'];
    accordion.after(twin);
    const report = () =>
      void Promise.all([accordion.updateComplete, twin.updateComplete]).then(
        () => {
          const diff = diffAccordionAria(
            snapshotAccordionAria(accordion),
            snapshotAccordionAria(twin),
          );
          log(
            diff.length === 0
              ? 'ARIA differences: 0'
              : `ARIA differences: ${diff.join('; ')}`,
          );
        },
      );
    for (const [from, to] of [
      [accordion, twin],
      [twin, accordion],
    ] as const)
      from.addEventListener('war-item-toggle', (event) => {
        const { itemId, expanded } = (
          event as CustomEvent<{ itemId: string; expanded: boolean }>
        ).detail;
        if (values.sync && to.isExpanded(itemId) !== expanded)
          void (expanded ? to.open(itemId) : to.close(itemId));
        report();
      });
    report();
  },
});
