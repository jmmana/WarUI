import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A09-F19',
  title: 'Selection with active filter and bulk actions',
  expected:
    'With an active query, Select all respects selectAllScope. The bulk bar reports how many selected items are hidden by the filter and emits bulkAction with the selected ids.',
  controls: [
    choice('scope', 'selectAllScope', 'visible', ['visible', 'all']),
    check('keep', 'keepHiddenSelection', true),
  ],
  attributes: () => [['searchable', true]],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = [
      'Shipping',
      'Returns',
      'Warranty',
      'Deprecated API',
      'Deprecated SDK',
      'Billing',
    ].map((header) => ({
      value: header.toLowerCase().replace(/\W+/g, '-'),
      header,
      content: `${header} details`,
    }));
    accordion.selectionMode = 'multiple';
    accordion.selectAllScope = values.scope === 'all' ? 'all' : 'visible';
    accordion.keepHiddenSelection = Boolean(values.keep);
    accordion.bulkActions = [
      { id: 'archive', label: 'Archive selected' },
      { id: 'export', label: 'Export' },
    ];
    accordion.selectedIds = ['shipping', 'billing'];
    accordion.addEventListener('war-bulk-action', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Select all', () => accordion.selectAll());
  },
});
