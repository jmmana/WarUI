import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A09-F14',
  title: 'Sticky item headers',
  expected:
    'While an expanded panel scrolls past, its header sticks at stickyOffset and gains a stuck state. Collapsing from the sticky header keeps the header in view.',
  controls: [
    check('sticky', 'stickyHeaders', true),
    {
      name: 'offset',
      label: 'stickyOffset (px)',
      type: 'number',
      default: 0,
      min: 0,
      max: 120,
    },
  ],
  markup: () => '',
  setup(accordion, values, log) {
    const filler = 'Long paragraph of terms. '.repeat(400);
    accordion.items = ['Terms', 'Privacy', 'Cookies'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: filler,
    }));
    accordion.defaultExpanded = ['terms'];
    accordion.stickyHeaders = Boolean(values.sticky);
    accordion.stickyOffset = Number(values.offset);
    accordion.addEventListener('war-sticky-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
