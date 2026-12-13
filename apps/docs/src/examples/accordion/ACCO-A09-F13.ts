import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A09-F13',
  title: 'Cross-section drag with drop constraints',
  expected:
    'Dragging over another section highlights valid drops. Archive rejects locked items and shows a not-allowed indicator. A valid drop moves the item and fires itemMove.',
  controls: [
    check('cross', 'crossSectionReorder', true),
    check('rule', 'canDrop rule (Archive rejects locked)', true),
    check('hover', 'Expand collapsed section on hover', true),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = [
      { value: 'pw', header: 'Password', group: 'account' },
      { value: 'mail', header: 'Email', group: 'account' },
      { value: '2fa', header: 'Two-factor auth', group: 'account' },
      { value: 'log', header: 'Audit log', group: 'security', locked: true },
      { value: 'old', header: 'Old policy', group: 'archive' },
    ];
    accordion.groups = ['account', 'security', 'archive'].map((id) => ({ id }));
    accordion.sectionCollapsible = true;
    accordion.collapsedSections = ['archive'];
    accordion.reorderable = true;
    accordion.keyboardReorder = true;
    accordion.crossSectionReorder = Boolean(values.cross);
    accordion.expandOnDragHover = Boolean(values.hover);
    if (values.rule)
      accordion.canDrop = (entry, section) =>
        !(section === 'archive' && entry.locked === true);
    accordion.addEventListener('war-item-move', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
