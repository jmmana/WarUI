import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F05',
  'Nested accordions',
  'Open a child panel without changing the parent group selection.',
  {
    name: 'nested',
    label: 'Show nested group',
    type: 'checkbox',
    default: true,
  },
  (group, value, target) => {
    if (value !== true) return;
    const parent = target.ownerDocument.createElement('war-collapse');
    parent.label = 'Nested group';
    parent.dataset.key = 'nested';
    const child = target.ownerDocument.createElement('war-accordion');
    child.items = [
      { key: 'nested-a', label: 'Nested item', content: 'Nested content' },
      {
        key: 'nested-b',
        label: 'Another item',
        content: 'Independent selection',
      },
    ];
    parent.append(child);
    group.append(parent);
    group.value = ['nested'];
  },
);
