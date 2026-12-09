import { createDiagramModel } from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const task = (id: string, x: number, y: number, parentId?: string) => ({
  id,
  type: 'service',
  x,
  y,
  width: 120,
  height: 48,
  ...(parentId ? { parentId } : {}),
  data: { label: id },
});

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F01',
  title: 'Basic group container',
  description:
    'A node with isGroup frames the nodes whose parentId is its id. getChildren() and getParent() read the structure; groupPadding sets the inner spacing.',
  expectedBehavior:
    'Children render inside the Payments Cluster frame with the configured padding. Moving a node in or out with the dropdown redraws the frame around its members.',
  controls: [
    { name: 'groupPadding', label: 'Group padding', type: 'number', default: 16, min: 0, max: 48 },
    { name: 'showBorder', label: 'Group border', type: 'checkbox', default: true },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    element.model = createDiagramModel({
      nodes: [
        { id: 'cluster', type: 'group', x: 0, y: 0, width: 200, height: 120, isGroup: true, data: { label: 'Payments Cluster' } },
        task('billing', 60, 90, 'cluster'),
        task('ledger', 220, 90, 'cluster'),
        task('refunds', 140, 170, 'cluster'),
        task('gateway', 20, 330),
        task('reports', 360, 330),
      ],
      connectors: [
        { id: 'g-b', source: { nodeId: 'gateway' }, target: { nodeId: 'billing' } },
        { id: 'b-l', source: { nodeId: 'billing' }, target: { nodeId: 'ledger' } },
        { id: 'l-r', source: { nodeId: 'ledger' }, target: { nodeId: 'reports' } },
      ],
    });
    element.groupPadding = Number(values.groupPadding ?? 16);
    element.showGroupBorder = values.showBorder !== false;
    element.fitToContent();
    const label = doc.createElement('label');
    label.textContent = 'Parent of Reports ';
    const select = doc.createElement('select');
    for (const [value, text] of [['', 'none (top level)'], ['cluster', 'Payments Cluster'], ['gateway', 'Gateway (not a group)']]) {
      const option = doc.createElement('option');
      option.value = value!;
      option.textContent = text!;
      select.append(option);
    }
    const status = doc.createElement('output');
    status.setAttribute('aria-live', 'polite');
    const report = () => {
      status.textContent = `Cluster children: ${element.getChildren('cluster').join(', ')}`;
    };
    select.addEventListener('change', () => {
      try {
        element.setParent('reports', select.value || null);
        report();
      } catch (error) {
        status.textContent = error instanceof Error ? error.message : 'Rejected.';
      }
    });
    label.append(select);
    target.append(label, status);
    report();
  },
});
