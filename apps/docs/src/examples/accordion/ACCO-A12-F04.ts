import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A12-F04',
  title: 'Deterministic ID generation for snapshots and SSR',
  expected:
    'With a seed set, two renders produce identical ids and the diff is empty. aria-controls and aria-labelledby always reference existing ids.',
  controls: [{ name: 'seed', label: 'idSeed', type: 'text', default: 'faq' }],
  markup: () => '',
  setup(accordion, values, log) {
    const twin = accordion.ownerDocument.createElement('war-accordion-list');
    for (const el of [accordion, twin]) {
      el.idSeed = String(values.seed);
      el.items = ['a', 'b'].map((value) => ({
        value,
        header: value,
        content: value,
      }));
    }
    accordion.after(twin);
    const ids = (el: typeof accordion) =>
      el
        .getItems()
        .flatMap((item) =>
          [...(item.shadowRoot?.querySelectorAll('[id]') ?? [])].map(
            (n) => n.id,
          ),
        );
    setTimeout(() => {
      const left = ids(accordion);
      const right = ids(twin);
      const diff = left.filter((id, i) => id !== right[i]);
      log(
        `server ids: ${left.join(', ')}\nclient ids: ${right.join(', ')}\ndiff: ${diff.length === 0 ? '(empty)' : diff.join(', ')}`,
      );
    }, 80);
  },
});
