import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

const categories = ['Account', 'Privacy'];

export default accordionExample({
  id: 'ACCO-A09-F21',
  title: 'Print options: scope, page breaks and contents',
  expected:
    'The preview shows only the items in scope, fully expanded, with page breaks per item or section and an optional table of contents listing the printed titles.',
  controls: [
    choice('scope', 'printScope', 'selected', [
      'all',
      'selected',
      'matches',
      'expanded',
    ]),
    choice('break', 'printPageBreak', 'item', ['none', 'item', 'section']),
    check('toc', 'printToc', true),
    check('nested', 'printNested', true),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = Array.from({ length: 8 }, (_, i) => ({
      value: `m${i + 1}`,
      header: `Module ${i + 1}`,
      content: 'Training content',
      category: categories[i % 2],
    }));
    accordion.groupField = 'category';
    accordion.groups = categories.map((id) => ({ id }));
    accordion.selectionMode = 'multiple';
    accordion.selectedIds = ['m1', 'm2', 'm3', 'm4'];
    accordion.printScope = values.scope as
      'all' | 'selected' | 'matches' | 'expanded';
    accordion.printPageBreak = values.break as 'none' | 'item' | 'section';
    accordion.printToc = Boolean(values.toc);
    accordion.printNested = Boolean(values.nested);
    accordion.addEventListener('war-after-print', () =>
      log('Printed and restored.'),
    );
    button('Print preview', () => {
      window.dispatchEvent(new Event('beforeprint'));
      setTimeout(() => window.dispatchEvent(new Event('afterprint')), 3000);
    });
  },
});
