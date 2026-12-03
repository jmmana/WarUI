import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F04',
  'Expand and collapse all',
  'Activate the host buttons to change the open selection.',
  { name: 'bulk', label: 'Allow expand all', type: 'checkbox', default: true },
  (group, value, target) => {
    group.mode = 'multiple';
    group.collapsible = true;
    for (const [label, handler] of [
      ['Expand all', () => group.expandAll()],
      ['Collapse all', () => group.collapseAll()],
    ] as const) {
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = handler;
      button.disabled = label === 'Expand all' && value !== true;
      target.append(button);
    }
  },
);
