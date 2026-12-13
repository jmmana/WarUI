import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A09-F20',
  title: 'Print mode: expand all',
  expected:
    'In print media every item is expanded, and chevrons and drag handles are hidden. Afterwards the expansion state, filter and scroll position are restored exactly.',
  controls: [
    choice('mode', 'printMode', 'expandAll', ['expandAll', 'asIs', 'none']),
    check('filtered', 'printIncludeFiltered'),
  ],
  attributes: () => [['searchable', true]],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = ['Privacy', 'Cookies', 'Terms', 'Refunds'].map(
      (header) => ({
        value: header.toLowerCase(),
        header,
        content: `${header} policy text.`,
      }),
    );
    accordion.defaultExpanded = ['privacy'];
    accordion.searchQuery = 'p';
    accordion.printMode = values.mode as 'expandAll' | 'asIs' | 'none';
    accordion.printIncludeFiltered = Boolean(values.filtered);
    accordion.addEventListener('war-before-print', () =>
      log('Print layout applied.'),
    );
    accordion.addEventListener('war-after-print', () => log('State restored.'));
    button('Print preview', () => {
      window.dispatchEvent(new Event('beforeprint'));
      setTimeout(() => window.dispatchEvent(new Event('afterprint')), 2000);
    });
    button('print()', () => void accordion.print());
  },
});
