import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F08',
  title: 'Compound component API',
  expected:
    'The accordion behaves identically regardless of wrapper depth. Items placed outside war-accordion-list warn in dev mode.',
  controls: [choice('depth', 'Wrapper depth', '1', ['0', '1', '2', '3'])],
  markup: (values) => {
    const depth = Number(values.depth);
    const open = '<div class="card">'.repeat(depth);
    const close = '</div>'.repeat(depth);
    return ['Profile', 'Security']
      .map(
        (name) =>
          `${open}<war-accordion-item value="${name}" header="${name}"><span slot="header">${name} <mark>Complete</mark></span><p slot="panel">${name} settings</p></war-accordion-item>${close}`,
      )
      .join('');
  },
  setup(accordion, _values, log) {
    log(
      `Registered items: ${accordion
        .getItems()
        .map((item) => item.value)
        .join(', ')}`,
    );
  },
});
