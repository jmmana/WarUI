import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F20',
  title: 'Staggered bulk transitions',
  expected:
    'Items begin 100ms apart, compressed to a 500ms total. Opposite bulk actions cancel pending starts. Focus stays on the button; use a polite live region for completion announcements.',
  controls: [check('stagger', 'Stagger transitions', true)],
  attributes: (v) => [
    ['expand-mode', 'multiple'],
    ['stagger-delay', v.stagger ? '100' : '0'],
    ['max-stagger-total', '500'],
  ],
  markup: () =>
    Array.from(
      { length: 10 },
      (_, i) =>
        `<war-accordion-item value="q${i}" header="Question ${i}" content="Answer ${i}"></war-accordion-item>`,
    ).join(''),
  setup: (accordion, _v, log, button) => {
    button('Expand all', () => {
      void Promise.resolve(accordion.expandAll()).then(() =>
        log('Expansion complete'),
      );
    });
    button('Collapse all', () => {
      void Promise.resolve(accordion.collapseAll()).then(() =>
        log('Collapse complete'),
      );
    });
  },
});
